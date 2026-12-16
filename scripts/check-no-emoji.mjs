// Project rule: no emojis in the repository. Use the SVG icon set instead.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const binaryFile = /\.(png|jpe?g|webp|ico|woff2?|pdf)$/i;
const emoji = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u{FE0F}|\u{20E3}/gu;
const allowed = new Set(['\u{A9}', '\u{AE}', '\u{2122}']); // Copyright, registered and trademark.

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
  encoding: 'utf8',
})
  .split('\0')
  // Git still lists a file that was deleted and not committed.
  .filter((file) => file && !binaryFile.test(file) && existsSync(file));

let found = 0;
for (const file of new Set(files)) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      for (const [character] of line.matchAll(emoji)) {
        if (!allowed.has(character)) {
          found += 1;
          const code = character.codePointAt(0).toString(16).toUpperCase();
          console.error(`${file}:${index + 1}: emoji U+${code}`);
        }
      }
    });
}

if (found > 0) {
  process.exit(1);
}
console.log(`No emojis in ${files.length} files.`);
