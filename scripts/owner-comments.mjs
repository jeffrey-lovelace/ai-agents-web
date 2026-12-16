// Prints the comments and reviews that the owner wrote on an issue or pull request, and nobody else's.
// Usage: node scripts/owner-comments.mjs <number>
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const OWNER = 'jeffrey-lovelace';

/** Keeps what the owner wrote, oldest first. */
export function keepOwnerComments(comments) {
  return comments
    .filter(({ user, body }) => user?.login === OWNER && body)
    .map(({ body, created_at, submitted_at }) => ({ body, date: created_at ?? submitted_at }))
    .sort((a, b) => a.date.localeCompare(b.date));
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

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const number = process.argv[2] ?? '';
  if (!/^\d+$/.test(number)) {
    console.error('Usage: node scripts/owner-comments.mjs <number>');
    process.exit(1);
  }
  const kept = keepOwnerComments(readComments(number));
  console.log(
    kept.map(({ date, body }) => `--- ${date}\n${body}`).join('\n') ||
      'No comments from the owner.',
  );
}
