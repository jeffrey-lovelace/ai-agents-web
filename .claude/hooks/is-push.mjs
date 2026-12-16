/** Tells whether a shell command runs "git push", ignoring text inside quotes, heredocs and here-strings. */
export function isPush(command) {
  const bare = command
    .replace(/\\\r?\n/g, ' ')
    // Heredocs and PowerShell here-strings hold text, often with unpaired apostrophes.
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?!\w)/g, '$3')
    .replace(/@(['"])\r?\n[\s\S]*?\n\1@/g, 'quoted')
    .replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, 'quoted');
  // "push" has to be the git subcommand, after options such as "-C folder" or "--no-pager".
  return /(?:^|[\s;&|(])git(?:\.exe)?(?:\s+(?:(?:-[cC]|--git-dir|--work-tree)\s+\S+|-\S+))*\s+push(?![\w-])/.test(
    bare,
  );
}
