/** The instructions agents follow must match the project: every task, link and skill exists. */
import { existsSync, globSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');
const documents = ['AGENTS.md', 'README.md', ...globSync(['docs/**/*.md', '.harness/**/*.md'])];
const tasks = new Set([
  'help', // an alias of the default task
  ...Array.from(read('Taskfile.yml').matchAll(/^ {2}([\w:]+):$/gm), (match) => match[1]),
]);

describe.each(documents)('%s', (document) => {
  it('names only tasks that exist', () => {
    // `task name` in inline code, and "task name" starting a line of a code block
    const named = read(document).matchAll(/(?:`|^)task ([a-z\d]+(?::[a-z\d]+)*)/gm);
    expect(Array.from(named, (match) => match[1]).filter((name) => !tasks.has(name))).toEqual([]);
  });

  it('has no broken relative link', () => {
    const links = read(document).matchAll(/\]\((?!https?:\/\/|#|mailto:)([^)#\s]+)/g);
    const targets = Array.from(links, (match) => match[1] ?? '');
    expect(targets.filter((link) => !existsSync(join(dirname(document), link)))).toEqual([]);
  });
});

it('names every skill and agent after its file', () => {
  const skills = globSync('.harness/skills/*/SKILL.md');
  const agents = globSync('.harness/agents/*.md');
  expect(skills).not.toEqual([]);
  expect(agents).not.toEqual([]);
  for (const path of [...skills, ...agents]) {
    const name = skills.includes(path) ? basename(dirname(path)) : basename(path, '.md');
    const header = read(path).split('---')[1];
    expect(header).toContain(`\nname: ${name}\n`);
    expect(header).toContain('\ndescription:');
  }
});

it('links the files of each tool to the harness', () => {
  const inClaude = readdirSync('.claude').map((name) => join('.claude', name));
  const links = ['CLAUDE.md', ...inClaude].filter((path) => lstatSync(path).isSymbolicLink());
  expect(links.length).toBeGreaterThan(1);
  expect(links.filter((link) => !existsSync(link))).toEqual([]);
});
