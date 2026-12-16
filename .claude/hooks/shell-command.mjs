const quoted = /"(?:\\.|[^"\\])*"|'[^']*'/g;
// Splits at ";", "&&", "||" and line ends outside quotes. A pipeline stays whole: its parts share data.
const commandParts = /(?:"(?:\\.|[^"\\])*"|'[^']*'|&(?!&)|\|(?!\|)|[^;&|\n"'])+/g;
const pipelineSteps = /(?:"(?:\\.|[^"\\])*"|'[^']*'|[^|"'])+/g;
const webClient = /\b(?:curl|wget|irm|iwr|Invoke-RestMethod|Invoke-WebRequest)\b/i;

// Heredocs and PowerShell here-strings hold text. The shell runs "$(...)" in them unless the quotes are literal.
const literalHeredoc = /(?<!<)<<(?!<)-?\s*(['"])(\w+)\1([^\n]*)\n(?:[\s\S]*?\n)??\s*\2(?!\w)/g;
const literalHereString = /@'\r?\n[\s\S]*?\n'@/g;
const expandingHeredoc = /(?<!<)<<(?!<)-?\s*(\w+)([^\n]*)\n(?:[\s\S]*?\n)??\s*\1(?!\w)/g;
const expandingHereString = /@"\r?\n[\s\S]*?\n"@/g;
const substitution = /(?<!\\)\$\(/g;

/** Splits a shell line into the commands it runs, each with its pipeline. Includes the ones inside "$(...)". */
export function splitCommands(command) {
  const text = withoutLiteralText(command);
  // Lines are joined last: a heredoc can end in a backtick, as Markdown does.
  return [text, ...findSubstitutions(text)].flatMap(
    (source) => joinLines(withoutExpandingText(source)).match(commandParts) ?? [],
  );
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

function joinLines(text) {
  return text.replace(/[\\`]\r?\n/g, ' ');
}

function withoutLiteralText(text) {
  return text.replace(literalHeredoc, '$3').replace(literalHereString, 'quoted');
}

function withoutExpandingText(text) {
  return text.replace(expandingHeredoc, '$2').replace(expandingHereString, 'quoted');
}

function findSubstitutions(text) {
  const expanded = text.replace(quoted, (match) => (match.startsWith("'") ? 'quoted' : match));
  return [...expanded.matchAll(substitution)].map(({ 0: opening, index }) =>
    untilClosed(expanded.slice(index + opening.length)),
  );
}

function untilClosed(text) {
  let depth = 1;
  for (let position = 0; position < text.length; position++) {
    if (text[position] === '(') depth++;
    if (text[position] === ')' && --depth === 0) return text.slice(0, position);
  }
  return text;
}
