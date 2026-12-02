import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const root = resolve(__dirname, '..');
const readme = readFileSync(resolve(root, 'README.md'), 'utf8');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
  engines: { node: string };
};

describe('README', () => {
  it('only documents npm scripts that exist in package.json', () => {
    const documented = new Set([...readme.matchAll(/npm run ([a-z][\w:-]*)/g)].map(match => match[1]));
    const missing = [...documented].filter(name => !(name in pkg.scripts));
    expect(missing).toEqual([]);
  });

  it('states the Node major that package.json engines requires', () => {
    const minimum = /(\d+)\./.exec(pkg.engines.node.replace('>=', ''))?.[1];
    expect(readme).toContain(`Node.js ${minimum}+`);
    expect(readme).toContain(`FROM node:${minimum}-alpine`);
  });
});
