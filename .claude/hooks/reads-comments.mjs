import { callsGitHubApi, splitCommands, splitPipeline, withoutQuotes } from './shell-command.mjs';

const showsIssues = /\bgh\b.*\b(?:issue|pr)\s+(?:view|list|status)\b/;
const commentsFlag = /\bview\b.*\s(?:--comments\b|-c\b)/;
const commentsField = /\s--json[\s=]*["']?[\w,\s]*\b(?:comments|reviews|latestReviews)\b/;
// The timeline holds the text of the comments too. "/events" does not.
const commentsPath = /\/(?:comments|reviews|timeline)\b/;
const commentsQuery = /\bgraphql\b[\s\S]*\b(?:comments|reviews|reviewThreads|timelineItems)\b/;
const readMethod = /\s(?:-X|--?method|--request)[\s=]*GET\b/i;
const writeMethod = /\s(?:-X|--?method|--request)[\s=]*(?:POST|PATCH|PUT|DELETE)\b/i;
const curlGet = /\s(?:-[a-zA-Z]*G|--get)\b/;
// Data turns the request into a POST. In curl, "-f" means something else.
const ghData = /\s(?:-f|-F|--field|--raw-field|--input)/;
const curlData = /\s(?:-d|-F|--data|--json|--form)/;
// The shell also runs these inside double quotes. A heredoc there is text, such as a commit message.
const substitution = /\$\(\s*(?!cat\s*<<)/g;

/** Tells whether a shell command would show GitHub comments without checking who wrote them. */
export function readsComments(command) {
  return [command, ...findSubstitutions(command)]
    .flatMap(splitCommands)
    .flatMap(splitPipeline)
    .some(showsComments);
}

function findSubstitutions(command) {
  return [...command.matchAll(substitution)].map(({ 0: opening, index }) =>
    untilClosed(command.slice(index + opening.length)),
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

function showsComments(step) {
  const bare = withoutQuotes(step);
  if (showsIssues.test(bare)) {
    return commentsFlag.test(bare) || commentsField.test(step);
  }
  if (!callsGitHubApi(step)) {
    return false;
  }
  return commentsQuery.test(step) || (commentsPath.test(step) && !sendsData(bare));
}

function sendsData(bare) {
  if (readMethod.test(bare)) {
    return false;
  }
  if (writeMethod.test(bare)) {
    return true;
  }
  return /\bgh(?:\.exe)?\s+api\b/.test(bare)
    ? ghData.test(bare)
    : curlData.test(bare) && !curlGet.test(bare);
}
