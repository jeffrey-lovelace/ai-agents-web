const quoted = /"(?:\\.|[^"\\])*"|'[^']*'/g;
// Splits at ";", "&&", "||" and line ends outside quotes. A pipeline stays whole: its parts share data.
const commandParts = /(?:"(?:\\.|[^"\\])*"|'[^']*'|&(?!&)|\|(?!\|)|[^;&|\n"'])+/g;

/** Splits a shell line into the commands it runs, each with its pipeline. */
export function splitCommands(command) {
  return command.replace(/\\\r?\n/g, ' ').match(commandParts) ?? [];
}

/** Hides quoted text, which is often a message that only talks about a command. */
export function withoutQuotes(part) {
  return part.replace(quoted, 'quoted');
}

/** Tells whether the command calls the GitHub API, through gh or curl. */
export function callsGitHubApi(part) {
  const bare = withoutQuotes(part);
  return (
    /\bgh(?:\.exe)?\s+api\b/.test(bare) ||
    (/\bcurl\b/.test(bare) && part.includes('api.github.com'))
  );
}
