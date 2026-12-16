import { callsGitHubApi, splitCommands, splitPipeline, withoutQuotes } from './shell-command.mjs';

const showsIssues = /\bgh\b.*\b(?:issue|pr)\s+(?:view|list|ls|status)\b/;
const commentsFlag = /\bview\b.*\s(?:--comments\b|-c\b)/;
const commentsField = /\s--json[\s=]*["']?[\w,\s]*\b(?:comments|reviews|latestReviews)\b/;
// The timeline holds the text of the comments too. "/events" does not.
const commentsPath = /\/(?:comments|reviews|timeline)\b/;
const commentsQuery = /\b(?:comments|reviews|reviewThreads|timelineItems)\b/;
const readMethod = /\s(?:-X|--?method|--request)[\s=]*GET\b/i;
const writeMethod = /\s(?:-X|--?method|--request)[\s=]*(?:POST|PATCH|PUT|DELETE)\b/i;
const curlGet = /\s(?:-[a-zA-Z]*G|--get)\b/;
// Data turns the request into a POST. In curl, "-f" means something else.
const ghData = /\s(?:-f|-F|--field|--raw-field|--input)/;
const curlData = /\s(?:-d|-F|--data|--json|--form)/;

/** Tells whether a shell command would show GitHub comments without checking who wrote them. */
export function readsComments(command) {
  return splitCommands(command).some(
    (part) => queriesComments(part) || splitPipeline(part).some(showsComments),
  );
}

// Judges the whole pipeline, because the query can come from the step before.
function queriesComments(part) {
  return callsGitHubApi(part) && /\bgraphql\b/.test(part) && commentsQuery.test(part);
}

function showsComments(step) {
  const bare = withoutQuotes(step);
  if (showsIssues.test(bare)) {
    return commentsFlag.test(bare) || commentsField.test(step);
  }
  return callsGitHubApi(step) && commentsPath.test(step) && !sendsData(bare);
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
