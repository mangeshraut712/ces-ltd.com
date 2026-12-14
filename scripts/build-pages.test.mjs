import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmod, cp, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const scriptsDirectory = path.dirname(fileURLToPath(import.meta.url));
const buildScript = path.join(scriptsDirectory, 'build-pages.mjs');

test('preserves the Next upgrade retry receipt while clearing the build cache', async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'ces-build-pages-'));

  try {
    const tempScriptsDirectory = path.join(tempRoot, 'scripts');
    const apiDirectory = path.join(tempRoot, 'src', 'app', 'api');
    const retryDirectory = path.join(
      tempRoot,
      '.next',
      'cache',
      'next-agentic-upgrade-retries',
    );
    const fakeBinDirectory = path.join(tempRoot, 'bin');
    const retryReceipt = path.join(retryDirectory, 'retry.json');

    await Promise.all([
      mkdir(tempScriptsDirectory, { recursive: true }),
      mkdir(apiDirectory, { recursive: true }),
      mkdir(retryDirectory, { recursive: true }),
      mkdir(fakeBinDirectory, { recursive: true }),
    ]);
    await cp(buildScript, path.join(tempScriptsDirectory, 'build-pages.mjs'));
    await Promise.all([
      writeFile(path.join(apiDirectory, 'route.ts'), 'export {}\n'),
      writeFile(retryReceipt, '{"issuedAt":1}\n'),
      writeFile(
        path.join(fakeBinDirectory, 'npx'),
        '#!/bin/sh\n'
          + 'test -f "$PWD/.next/cache/next-agentic-upgrade-retries/retry.json"\n',
      ),
    ]);
    await chmod(path.join(fakeBinDirectory, 'npx'), 0o755);

    const result = spawnSync(process.execPath, ['scripts/build-pages.mjs'], {
      cwd: tempRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        PATH: `${fakeBinDirectory}:${process.env.PATH}`,
      },
    });

    assert.equal(result.status, 0, result.stderr);
    assert.equal(await readFile(retryReceipt, 'utf8'), '{"issuedAt":1}\n');
    assert.equal(
      await readFile(path.join(apiDirectory, 'route.ts'), 'utf8'),
      'export {}\n',
    );
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

for (const scenario of ['stranded stash', 'conflicting source', 'source created during build', 'failed build']) {
  test(`preserves API sources with ${scenario}`, async t => {
    const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'ces-api-recovery-'));
    t.after(() => rm(tempRoot, { recursive: true, force: true }));
    const apiDirectory = path.join(tempRoot, 'src', 'app', 'api');
    const stashDirectory = path.join(tempRoot, '.api-routes-stash');
    const binDirectory = path.join(tempRoot, 'bin');
    const startsWithStash = scenario === 'stranded stash' || scenario === 'conflicting source';
    await Promise.all([
      mkdir(path.join(tempRoot, 'scripts'), { recursive: true }),
      mkdir(path.dirname(apiDirectory), { recursive: true }),
      mkdir(binDirectory),
      mkdir(startsWithStash ? stashDirectory : apiDirectory, { recursive: true }),
    ]);
    await cp(buildScript, path.join(tempRoot, 'scripts', 'build-pages.mjs'));
    await writeFile(path.join(startsWithStash ? stashDirectory : apiDirectory, 'route.ts'), 'original API\n');
    if (scenario === 'conflicting source') {
      await mkdir(apiDirectory, { recursive: true });
      await writeFile(path.join(apiDirectory, 'route.ts'), 'new API\n');
    }
    await writeFile(path.join(binDirectory, 'npx'), '#!/bin/sh\n' + (
      scenario === 'source created during build'
        ? 'mkdir -p src/app/api\nprintf "new API\\n" > src/app/api/route.ts\n'
        : scenario === 'failed build' ? 'exit 1\n' : 'exit 0\n'
    ));
    await chmod(path.join(binDirectory, 'npx'), 0o755);
    const result = spawnSync(process.execPath, ['scripts/build-pages.mjs'], {
      cwd: tempRoot,
      encoding: 'utf8',
      env: { ...process.env, PATH: `${binDirectory}:${process.env.PATH}` },
    });

    if (scenario === 'stranded stash' || scenario === 'failed build') {
      assert.equal(result.status, scenario === 'failed build' ? 1 : 0, result.stderr);
      assert.equal(await readFile(path.join(apiDirectory, 'route.ts'), 'utf8'), 'original API\n');
      await assert.rejects(readFile(path.join(stashDirectory, 'route.ts')), { code: 'ENOENT' });
    } else {
      assert.notEqual(result.status, 0, 'a source conflict must stop the build');
      assert.equal(await readFile(path.join(apiDirectory, 'route.ts'), 'utf8'), 'new API\n');
      assert.equal(await readFile(path.join(stashDirectory, 'route.ts'), 'utf8'), 'original API\n');
      assert.match(result.stderr, /both|conflict/i);
    }
  });
}
