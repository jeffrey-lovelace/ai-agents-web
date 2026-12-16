/** Tells whether a shell command puts the label "accepted" on an issue. Only the owner does that, on GitHub. */
export function isAcceptance(command) {
  const text = command.replace(/\\\r?\n/g, ' ');
  const labelFlag = /(?:--add-label|--label|-l)[\s=]*(?:"[^"]*\baccepted\b|'[^']*\baccepted\b|[^\s"']*\baccepted\b)/;
  const writesIssue = /\bissue\s+(?:edit|create|new)\b/;
  if (writesIssue.test(text) && labelFlag.test(text)) {
    return true;
  }
  const callsApi = /\bgh(?:\.exe)?["']?\s+api\b|api\.github\.com/.test(text);
  // The REST call names the label. GraphQL only carries its id, so every label mutation counts.
  const writesLabel =
    (/\/(?:issues|labels)\b/.test(text) &&
      /\baccepted\b/.test(text) &&
      /(?:^|\s)(?:-X|--method|--request|-f|-F|-d|--field|--raw-field|--data\S*|--input)/.test(text)) ||
    /\b(?:addLabelsToLabelable|updateIssue|createIssue)\b/.test(text);
  return callsApi && writesLabel;
}
