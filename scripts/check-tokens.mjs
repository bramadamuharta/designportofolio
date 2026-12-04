#!/usr/bin/env node
// Every colour, shadow and easing curve in a component comes from a token:
// colours and shadows from src/styles/index.css, JS curves from
// src/lib/motion.ts. This fails on a raw hex, rgb()/rgba(), cubic-bezier() or
// inline ease array in src/**/*.ts(x). A line that must keep a raw value (a
// drawn gradient, a flag's colours) carries `token-ignore:` and the reason.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('../src/', import.meta.url).pathname;
const SKIP = [
  /\.test\.ts$/,
  /^lib\/motion\.ts$/, // the curves themselves
  /^routes\/Kit\.tsx$/, // the review sheet, not a page
  /^components\/LanguageSwitch\.tsx$/, // flags keep their national colours
];
const RAW = [
  [/#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b(?![\w-])/, 'hex colour'],
  [/\brgba?\(/, 'rgb() colour'],
  [/cubic-bezier\(/, 'cubic-bezier()'],
  [/\bease:\s*\[/, 'inline ease array'],
  // A curve inside an expression (`ease: open ? [0.34, …] : …`): four numbers
  // in brackets on a line that names an ease.
  [/\bease\b.*\[\s*-?[\d.]+\s*(,\s*-?[\d.]+\s*){3}\]/, 'inline ease array'],
];

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : [],
  );

const found = [];
for (const path of files(ROOT)) {
  const rel = path.slice(ROOT.length);
  if (SKIP.some((re) => re.test(rel))) continue;
  readFileSync(path, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (line.includes('token-ignore:')) return;
      for (const [re, what] of RAW) if (re.test(line)) found.push(`src/${rel}:${i + 1}  ${what}`);
    });
}

if (found.length) {
  console.error(`Raw values outside the tokens (${found.length}):\n  ${found.join('\n  ')}`);
  console.error(
    'Use a token from src/styles/index.css or src/lib/motion.ts, or mark the line token-ignore: <reason>.',
  );
  process.exit(1);
}
console.log('tokens: every colour, shadow and curve comes from a token');
