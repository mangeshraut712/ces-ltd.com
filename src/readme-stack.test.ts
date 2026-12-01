import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('README stack versions', () => {
  it('quotes the Next.js and Three.js versions pinned in package.json', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
    };
    const readme = readFileSync(join(process.cwd(), 'README.md'), 'utf8');
    const nextVersion = pkg.dependencies.next;
    expect(nextVersion).toBe('16.4.6');
    expect(readme).toMatch(new RegExp(`Next\\.js-${nextVersion.replaceAll('.', '\\.')}-`));
    expect(readme).toMatch(
      new RegExp(`"Framework": "Next\\.js ${nextVersion.replaceAll('.', '\\.')} \\(App Router\\)"`),
    );
    expect(readme.includes('Next.js 16.0.1')).toBe(false);

    const three = pkg.dependencies.three;
    const threeMajor = /0\.(\d+)/.exec(three);
    expect(threeMajor).not.toBeNull();
    expect(readme).toMatch(new RegExp(`Three\\.js R${threeMajor![1]}`));
    expect(readme.includes('Three.js R163')).toBe(false);
  });
});
