const quoted = /"(?:\\.|[^"\\])*"|'[^']*'/g;
// Splits at ";", "&&", "||" and line ends outside quotes. A pipeline stays whole: its input can hold the label.
const commandParts = /(?:"(?:\\.|[^"\\])*"|'[^']*'|&(?!&)|\|(?!\|)|[^;&|\n"'])+/g;
const labelFlag =
  /\s(?:--add-label|--label|-l)[\s=]*(?:"[^"]*\baccepted\b|'[^']*\baccepted\b|[^\s"']*\baccepted\b)/i;
const writeFlag = /\s(?:-X|--method|--request|-f|-F|-d|--field|--raw-field|--data\S*|--input)/;
// GraphQL only carries the id of a label, so every mutation that can set one counts.
const labelMutation = /\b(?:addLabelsToLabelable|updateIssue|createIssue)\b/;

/** Tells whether a shell command puts the label "accepted" on an issue. Only the owner does that, on GitHub. */
export function isAcceptance(command) {
  const parts = command.replace(/\\\r?\n/g, ' ').match(commandParts) ?? [];
  return parts.some(acceptsRequirement);
}

function acceptsRequirement(part) {
  const bare = part.replace(quoted, 'quoted');
  if (/\bgh\b.*\bissue\s+(?:edit|create|new)\b/.test(bare) && labelFlag.test(part)) {
    return true;
  }
  const callsApi =
    /\bgh(?:\.exe)?\s+api\b/.test(bare) || (/\bcurl\b/.test(bare) && part.includes('api.github.com'));
  const setsLabel =
    /\/(?:issues|labels)\b/.test(part) && /\baccepted\b/i.test(part) && writeFlag.test(bare);
  return callsApi && (setsLabel || labelMutation.test(part));
}
