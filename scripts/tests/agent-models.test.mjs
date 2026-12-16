// An agent without a model inherits the one of the conversation, which is usually the most expensive.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const folder = new URL('../../.claude/agents/', import.meta.url);

for (const file of readdirSync(folder).filter((name) => name.endsWith('.md'))) {
  test(`${file} names its default model`, () => {
    const [, frontmatter] = readFileSync(new URL(file, folder), 'utf8').split(/^---\r?$/m);
    assert.match(frontmatter, /^model: (?:haiku|sonnet|opus)\r?$/m);
  });
}
