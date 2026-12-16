// Keeps the files that agents load small: every line is paid for in each conversation.
import { globSync, readFileSync } from 'node:fs';

const limits = [
  { pattern: 'CLAUDE.md', maxBytes: 1500 },
  { pattern: 'AGENTS.md', maxBytes: 4000 },
  { pattern: '.claude/rules/*.md', maxBytes: 4000 },
  { pattern: '.claude/agents/*.md', maxBytes: 3500 },
  { pattern: 'docs/context/*.md', maxBytes: 8000 },
  { pattern: '.claude/agent-memory/*/MEMORY.md', maxBytes: 4000 },
];

let failed = false;
for (const { pattern, maxBytes } of limits) {
  for (const file of globSync(pattern)) {
    const bytes = Buffer.byteLength(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'));
    if (bytes > maxBytes) {
      failed = true;
      console.error(`${file}: ${bytes} bytes, the limit is ${maxBytes}. Merge or remove lines.`);
    }
  }
}

if (failed) {
  process.exit(1);
}
console.log('Context files are within their limits.');
