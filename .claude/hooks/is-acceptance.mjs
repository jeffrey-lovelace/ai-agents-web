import { callsGitHubApi, splitCommands, withoutQuotes } from './shell-command.mjs';

const labelFlag =
  /\s(?:--add-label|--label|-l)[\s=]*(?:"[^"]*\baccepted\b|'[^']*\baccepted\b|[^\s"']*\baccepted\b)/i;
const writeFlag =
  /\s(?:-X|--method|--request|-Method|-Body|-f|-F|-d|--field|--raw-field|--data\S*|--input)/;
// GraphQL only carries the id of a label, so every mutation that can set one counts.
const labelMutation = /\b(?:addLabelsToLabelable|updateIssue|createIssue)\b/;

/** Tells whether a shell command puts the label "accepted" on an issue. Only the owner does that, on GitHub. */
export function isAcceptance(command) {
  return splitCommands(command).some(acceptsRequirement);
}

function acceptsRequirement(part) {
  const bare = withoutQuotes(part);
  if (/\bgh\b.*\bissue\s+(?:edit|create|new)\b/.test(bare) && labelFlag.test(part)) {
    return true;
  }
  const setsLabel =
    /\/(?:issues|labels)\b/.test(part) && /\baccepted\b/i.test(part) && writeFlag.test(bare);
  return callsGitHubApi(part) && (setsLabel || labelMutation.test(part));
}
