/**
 * Lints and formats the file an agent just edited.
 *
 * Reads the tool call as JSON on stdin. Exit code 2 hands the remaining problems back to the
 * agent. Unused imports are left alone: they are often added one edit before the code that uses
 * them, and `task check:linter` still catches them.
 */
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';
import { json } from 'node:stream/consumers';

const root = resolve(import.meta.dirname, '../..');
const call = (await json(process.stdin)) as { tool_input?: { file_path?: string } };
const file = resolve(call.tool_input?.file_path ?? '');

const isCode = ['.ts', '.tsx', '.css', '.json'].includes(extname(file));
if (!isCode || relative(root, file).startsWith('..') || !existsSync(file)) process.exit(0);

const { status, stdout, stderr } = spawnSync(
  `${root}/node_modules/.bin/biome`,
  ['check', '--write', '--skip=correctness/noUnusedImports', '--no-errors-on-unmatched', file],
  { cwd: root, encoding: 'utf8' },
);
if (status === 1) {
  console.error(stdout + stderr);
  process.exit(2);
}
