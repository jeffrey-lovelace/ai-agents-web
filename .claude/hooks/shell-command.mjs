const quoted = /"(?:\\.|[^"\\])*"|'[^']*'/g;
// Splits at ";", "&&", "||" and line ends outside quotes. A pipeline stays whole: its parts share data.
const commandParts = /(?:"(?:\\.|[^"\\])*"|'[^']*'|&(?!&)|\|(?!\|)|[^;&|\n"'])+/g;
const pipelineSteps = /(?:"(?:\\.|[^"\\])*"|'[^']*'|[^|"'])+/g;
const webClient = /\b(?:curl|wget|irm|iwr|Invoke-RestMethod|Invoke-WebRequest)\b/i;

/** Splits a shell line into the commands it runs, each with its pipeline. */
export function splitCommands(command) {
  return command.replace(/[\\`]\r?\n/g, ' ').match(commandParts) ?? [];
}

/** Splits a pipeline, so that the flags of one program are not taken for those of another. */
export function splitPipeline(part) {
  return part.match(pipelineSteps) ?? [];
}

/** Hides quoted text, which is often a message that only talks about a command. */
export function withoutQuotes(part) {
  return part.replace(quoted, 'quoted');
}

/** Tells whether the command calls the GitHub API, through gh or a web client. */
export function callsGitHubApi(part) {
  const bare = withoutQuotes(part);
  return (
    /\bgh(?:\.exe)?\s+api\b/.test(bare) || (webClient.test(bare) && part.includes('api.github.com'))
  );
}
