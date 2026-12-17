# Contributing

## Set up

You need Node.js 24 and the .NET 10 SDK.

```bash
cd web && npm ci && npm start
cd api && dotnet run --project src/AiAgentsWeb.Api
```

The site runs at http://localhost:4200 and the API at http://localhost:5080. In development the API keeps
contact requests in memory, so you do not need Azure.

## Make a change

1. Create a branch from `develop`, such as `feat/pricing-page`.
2. Follow [the engineering rules](../.claude/rules/engineering.md). They apply to people and agents alike.
3. Run the checks listed in [AGENTS.md](../AGENTS.md).
4. Open a pull request titled with Conventional Commits, such as `feat(web): add the pricing page`. Merges
   are squashed, so that title becomes the commit on `develop`.
5. Merge when every check passes. Dev updates by itself.

## Release to production

Only the owner does this. Open a pull request from `develop` to `main` titled `chore: release <date>`, and merge it
with **Create a merge commit**, never squash. Then approve the deployment to prod. `develop` stays: do not delete it.

For an urgent fix, branch from `main`, open the pull request to `main` and squash it. Then bring the same commit to
`develop` with another pull request, or the next release may undo it.

## Edit the site text

Everything is in `web/src/app/content/site-content.ts`. To publish a price, replace `price: null` with the
text to show, such as `price: 'Desde 300 USD'`.

## Work with the agents

```bash
claude --agent lead
```

Describe the goal. The lead goes through requirements, architecture, design, development, review and QA until
everything passes, and opens a pull request. Then `approver` checks it independently
and a bot merges it. Sensitive changes, such as prices, infrastructure or the agents themselves, are assigned to
you with the label `approved-by-ai`, and you merge them. To use one directly, name it: "use the
code-reviewer agent on this branch". To improve their instructions from past findings, run `/retrospective`.

## Requirements

Ask Claude Code for `/discover` to research the market and get up to three proposals as issues labeled
`requirement`. The owner decides: add the label `accepted` to build one, or close it to reject it. `/build-next`
takes the oldest accepted requirement to a pull request. If you edit an accepted issue, remove the label and add
it again. Neither runs on a schedule.

Each issue also has a label with the AI model that works on it: `model:haiku`, `model:sonnet` or `model:opus`.
The agent proposes it with a reason. Swap the label to change it, at any time before the work starts.
