import { callsGitHubApi, splitCommands, withoutQuotes } from './shell-command.mjs';

const commentsFlag = /\s(?:--comments\b|-c\b)/;
const commentsField = /\s--json[\s=]*["']?[\w,\s]*\b(?:comments|reviews|latestReviews)\b/;
// The timeline holds the text of the comments too. "/events" does not.
const commentsPath = /\/(?:comments|reviews|timeline)\b/;
const commentsQuery = /\bgraphql\b[\s\S]*\b(?:comments|reviews|reviewThreads|timelineItems)\b/;
const sendsData = /\s(?:(?:-X|--method|--request)[\s=]*(?:POST|PATCH|PUT|DELETE)\b|--input\b)/i;

/** Tells whether a shell command would show GitHub comments without checking who wrote them. */
export function readsComments(command) {
  return splitCommands(command).some(showsComments);
}

function showsComments(part) {
  if (/\bgh\b.*\b(?:issue|pr)\s+view\b/.test(withoutQuotes(part))) {
    return commentsFlag.test(withoutQuotes(part)) || commentsField.test(part);
  }
  if (!callsGitHubApi(part)) {
    return false;
  }
  return commentsQuery.test(part) || (commentsPath.test(part) && !sendsData.test(part));
}
