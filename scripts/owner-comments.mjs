// Prints the comments and reviews that the owner wrote on an issue or pull request, and nobody else's.
// Usage: node scripts/owner-comments.mjs <number>
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const OWNER = 'jeffrey-lovelace';
const DECISIONS = ['APPROVED', 'CHANGES_REQUESTED'];

/** Keeps what the owner wrote or decided, oldest first. A pending review is a draft that was not sent. */
export function keepOwnerComments(comments) {
  return comments
    .filter(({ state }) => state !== 'PENDING')
    .filter(({ user, body, state }) => user?.login === OWNER && (body || DECISIONS.includes(state)))
    .map((comment) => ({ ...comment, date: comment.created_at ?? comment.submitted_at }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Writes a comment with its date, the decision of a review, and the line and id of an inline comment. */
export function formatComment({ date, body, state, path, line, original_line, id }) {
  const place = path && `${path}:${line ?? original_line ?? 'file'} (id ${id})`;
  return [`--- ${[date, state, place].filter(Boolean).join(' ')}`, body].filter(Boolean).join('\n');
}

function fetchAll(path) {
  const output = execFileSync(
    'gh',
    ['api', '--paginate', '--slurp', `repos/{owner}/{repo}/${path}`],
    {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    },
  );
  return JSON.parse(output).flat();
}

function readComments(number) {
  const comments = fetchAll(`issues/${number}/comments`);
  const isPullRequest = fetchAll(`issues/${number}`).some((issue) => issue.pull_request);
  return isPullRequest
    ? [...comments, ...fetchAll(`pulls/${number}/comments`), ...fetchAll(`pulls/${number}/reviews`)]
    : comments;
}

// The real path, because the script may be started through a link.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const number = process.argv[2] ?? '';
  if (!/^\d+$/.test(number)) {
    console.error('Usage: node scripts/owner-comments.mjs <number>');
    process.exit(1);
  }
  const kept = keepOwnerComments(readComments(number));
  console.log(kept.map(formatComment).join('\n') || 'No comments from the owner.');
}
