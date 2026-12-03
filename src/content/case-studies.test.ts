import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Rule 4: every image gets width and height, so nothing shifts as it loads.
// MDX is not typechecked, so the case study files themselves are checked here.
const DIR = new URL('./case-studies/', import.meta.url);
const files = readdirSync(DIR).filter((name) => name.endsWith('.mdx'));

/** Each `<Name …/>` element in a file, attributes and all. */
function elements(source: string, name: string) {
  return [...source.matchAll(new RegExp(`<${name}\\b[\\s\\S]*?/>`, 'g'))].map((m) => m[0]);
}

describe.each(files)('%s', (file) => {
  const source = readFileSync(new URL(file, DIR), 'utf8');

  it('gives every Figure and ImageCompare a width and a height', () => {
    const missing = [...elements(source, 'Figure'), ...elements(source, 'ImageCompare')].filter(
      (el) => !/\bwidth=\{/.test(el) || !/\bheight=\{/.test(el),
    );
    expect(missing).toEqual([]);
  });

  it('has no Markdown image, which cannot carry a size (use <Figure>)', () => {
    expect(source.match(/!\[[^\]]*\]\([^)]*\)/g) ?? []).toEqual([]);
  });
});
