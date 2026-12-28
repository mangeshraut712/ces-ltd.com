import { createHash } from 'node:crypto';

export type SafetyResult = {
  allowed: boolean;
  reason?: string;
};

// Bound repeated scans of malformed model output while allowing multiple prose fragments.
const MAX_RESCAN_STARTS = 64;
const FENCED_JSON_PATTERN = /^```[a-zA-Z]*\s*([\s\S]*?)\s*```$/;

/** Every balanced top-level {...} span, skipping braces inside JSON strings. */
function balancedObjects(text: string, firstOnly = false): string[] {
  const spans: string[] = [];
  let depth = 0;
  let start = -1;
  // String state is tracked at every depth, not only inside an object: a
  // quote in the prose around a verdict ("the "{" brace") must still hide the
  // brace that follows it, or that brace opens a phantom object whose close
  // is stolen from the real one and the verdict is dropped.
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === '}' && depth > 0) {
      depth -= 1;
      if (depth === 0) {
        spans.push(text.slice(start, i + 1));
        if (firstOnly) break;
      }
    }
  }
  return spans;
}

function collectJsonCandidates(raw: string): string[] {
  const trimmed = raw.trim();
  const candidates = [trimmed];

  const fenced = FENCED_JSON_PATTERN.exec(trimmed);
  if (fenced) {
    candidates.push(fenced[1].trim());
  }

  // Each object separately, so a restated schema or trailing braces around a
  // verdict can't turn the whole span into invalid JSON.
  candidates.push(...balancedObjects(trimmed));

  // An unmatched quote in the prose ("the user wrote \"you people...") would
  // otherwise hide every brace after it, drop the verdict and fail open. Scan
  // again, stepping over a whole balanced span even when its JSON is
  // malformed. Its nested examples are not independent decisions.
  let cursor = 0;
  for (let attempt = 0; attempt < MAX_RESCAN_STARTS; attempt += 1) {
    const start = trimmed.indexOf('{', cursor);
    if (start === -1) break;
    cursor = start + 1;
    const [candidate] = balancedObjects(trimmed.slice(start), true);
    if (!candidate) continue;
    candidates.push(candidate);
    cursor = start + candidate.length;
  }

  return [...new Set(candidates)];
}

/**
 * Parses the raw safety-classifier completion into a verdict.
 *
 * Language models routinely wrap JSON in markdown fences or add
 * surrounding prose even when a JSON response format is requested.
 * A rejection that fails to parse would otherwise be discarded by the
 * fail-open default, silently disabling the safety check, so lenient
 * extraction runs first.
 */
export function parseSafetyClassifierResponse(raw: string): SafetyResult {
  let allowed: SafetyResult | null = null;
  for (const candidate of collectJsonCandidates(raw)) {
    let envelope: (Partial<SafetyResult> & { result?: Partial<SafetyResult> }) | null;
    try {
      envelope = JSON.parse(candidate);
    } catch {
      continue; // Try the next extraction candidate.
    }
    // Honor only the named result wrapper when the outer verdict is absent.
    // Arbitrary nested fields may contain examples of the opposite decision.
    const parsed = typeof envelope?.allowed === 'boolean' ? envelope : envelope?.result;
    if (!parsed || typeof parsed.allowed !== 'boolean') continue;
    const result: SafetyResult = { allowed: parsed.allowed };
    if (typeof parsed.reason === 'string' && parsed.reason.trim().length > 0) {
      result.reason = parsed.reason;
    }
    // Any explicit rejection wins over an allow found elsewhere in the output.
    if (!result.allowed) return result;
    allowed ??= result;
  }
  if (allowed) return allowed;

  console.warn('Safety classifier returned no usable verdict; failing open.');
  return { allowed: true };
}

/**
 * Cache key for safety verdicts. Hashing the full message prevents two
 * different messages that merely share a 200-character prefix from
 * reusing each other's cached verdict inside the TTL window.
 */
export function buildSafetyCacheKey(message: string): string {
  return `safety:${createHash('sha256').update(message).digest('hex')}`;
}
