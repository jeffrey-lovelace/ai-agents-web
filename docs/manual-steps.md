# Manual steps

What is left to do by hand, because it needs an Azure account or a business decision. Until section 1 is
done, the deployment jobs are skipped and everything else works.

## 1. Connect Azure

Use [Azure Cloud Shell](https://shell.azure.com) in Bash mode: it already has the Azure CLI. You need to be
Owner of the subscription. The free App Service plan is used in dev. Prod uses a paid B1 plan: check its
[current price](https://azure.microsoft.com/pricing/details/app-service/linux/) before section 1.4.

### 1.1 Resource groups

Change `LOCATION` if you prefer another region. The groups only hold resources: the API and its storage go to the regions in
`infra/*.bicepparam` (`chilecentral` for the API), because App Service has no regional quota in `eastus2` for this subscription.

```bash
LOCATION=eastus2
SUBSCRIPTION_ID=$(az account show --query id -o tsv)
TENANT_ID=$(az account show --query tenantId -o tsv)

az provider register --namespace Microsoft.Web --wait
az provider register --namespace Microsoft.Storage --wait
az provider register --namespace Microsoft.Insights --wait

for ENV in dev prod; do
  az group create --name "rg-aiagents-$ENV" --location "$LOCATION"
done
```

### 1.2 Identities for the deployments

One identity per environment, without a password. Each can change only its own resource group, and can assign
only the role the API needs to write in its table.

This repository has immutable OIDC subjects, so the numeric IDs in `REPO` are required.

```bash
set +H # the conditions below contain "!", which an interactive shell would expand
REPO='repo:jeffrey-lovelace@346672103/ai-agents-web@1499567420'
TABLE_ROLE=0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3
CONDITION="((!(ActionMatches{'Microsoft.Authorization/roleAssignments/write'})) OR (@Request[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {$TABLE_ROLE})) AND ((!(ActionMatches{'Microsoft.Authorization/roleAssignments/delete'})) OR (@Resource[Microsoft.Authorization/roleAssignments:RoleDefinitionId] ForAnyOfAnyValues:GuidEquals {$TABLE_ROLE}))"

create_identity() { # $1: GitHub environment
  local app_id
  app_id=$(az ad app create --display-name "github-ai-agents-web-$1" --query appId -o tsv)
  az ad sp create --id "$app_id" --output none
  az ad app federated-credential create --id "$app_id" --output none --parameters "{
    \"name\": \"github-$1\",
    \"issuer\": \"https://token.actions.githubusercontent.com\",
    \"subject\": \"$REPO:environment:$1\",
    \"audiences\": [\"api://AzureADTokenExchange\"]
  }"
  echo "$app_id"
}

for ENV in dev prod; do
  APP_ID=$(create_identity "$ENV")
  SP_ID=$(az ad sp show --id "$APP_ID" --query id -o tsv)
  SCOPE="/subscriptions/$SUBSCRIPTION_ID/resourceGroups/rg-aiagents-$ENV"
  az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
    --role Contributor --scope "$SCOPE"
  az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
    --role 'Role Based Access Control Administrator' --scope "$SCOPE" \
    --condition "$CONDITION" --condition-version 2.0
  echo "$ENV: AZURE_CLIENT_ID=$APP_ID"
done
echo "AZURE_TENANT_ID=$TENANT_ID AZURE_SUBSCRIPTION_ID=$SUBSCRIPTION_ID"
```

### 1.3 Variables in GitHub

Run this on your computer, with the values printed above. They are identifiers, not secrets.

```bash
gh variable set AZURE_TENANT_ID --body '<tenant id>'
gh variable set AZURE_SUBSCRIPTION_ID --body '<subscription id>'
gh variable set AZURE_CLIENT_ID --env dev --body '<dev client id>'
gh variable set AZURE_CLIENT_ID --env prod --body '<prod client id>'
gh variable set AZURE_RESOURCE_GROUP --env dev --body rg-aiagents-dev
gh variable set AZURE_RESOURCE_GROUP --env prod --body rg-aiagents-prod
gh variable set AZURE_RESOURCE_GROUP --env preview --body rg-aiagents-dev
```

Then set the address that hears about new contact requests. The command asks for it, so it stays out of your
shell history. Without it the notice is off, and the deployment shows a warning.

```bash
gh secret set CONTACT_NOTICE_EMAIL --env prod
```

Set it in `dev` too if you want notices of test requests.

After the first deployment with it, Azure emails that address "Action required: Verify your email for Azure Monitor action
group". Until you open its link, no notice arrives.

### 1.4 First deployment

In the settings of the repository, under Environments, check the branches that can deploy: only `develop` in `dev`, and
only `main` in `prod`. Then:

```bash
gh variable set AZURE_DEPLOY_ENABLED --body true
gh workflow run deploy.yml --ref develop
```

That deploys dev. For prod, [release to `main`](contributing.md#release-to-production) and approve the deployment on the
page of that run in GitHub Actions.

### 1.5 Previews of pull requests

They need their own identity, because they run before the review. It can read the dev group and publish to the
dev site, and nothing else. Contributor is scoped to the site alone: Website Contributor covers `Microsoft.Web/sites`, not
`staticSites`, and cannot read the deployment token. Do this after the first deployment, when the site exists, and in the same Cloud
Shell session, or run the first blocks of 1.1 and 1.2 again for the variables and the function.

```bash
APP_ID=$(create_identity preview)
SP_ID=$(az ad sp show --id "$APP_ID" --query id -o tsv)
SITE_ID=$(az staticwebapp list --resource-group rg-aiagents-dev --query '[0].id' -o tsv)
az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
  --role Reader --scope "/subscriptions/$SUBSCRIPTION_ID/resourceGroups/rg-aiagents-dev"
az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
  --role Contributor --scope "$SITE_ID"
echo "preview: AZURE_CLIENT_ID=$APP_ID"
```

Then, on your computer: `gh variable set AZURE_CLIENT_ID --env preview --body '<preview client id>'`. Until
then, the "Publish preview" job fails. It is not a required check, so it does not block merges.

The Free plan allows three previews at a time.

## 2. Read the contact requests

An email arrives a few minutes after a request, with no customer data. One request can send more than one email,
and one email can cover several requests, so look at the table each time. Look once a week without an email too.

Azure asks you to verify the address with a one-time code, within 30 minutes of the first deployment. If it
expired, open Monitor, Alerts, Action groups, the group of the environment, and choose Resend. Then send a test
request from the site and check that the email arrives.

To read them, open the storage account of the environment in the Azure portal, then Storage browser, Tables,
`ContactSubmissions`. Give yourself the role "Storage Table Data Reader" on that account and
choose Microsoft Entra authentication, because account keys are turned off.

## 3. Read the funnel

The site counts page views and form steps per day, language and source, in the table `FunnelCounts`, with no
cookie or personal data ([ADR 9](adr/0009-anonymous-funnel-counters.md)). Give yourself the role "Storage Table
Data Reader" on the storage account, then run, in Cloud Shell or any computer signed in with `az login`:

```bash
git clone https://github.com/jeffrey-lovelace/ai-agents-web && cd ai-agents-web
ACCOUNT=$(az storage account list --resource-group rg-aiagents-prod --query '[0].name' -o tsv)
node scripts/funnel-report.mjs "$ACCOUNT" 2027-01-01 2027-01-31
```

Days are UTC. Read the numbers as trends: a bot that runs scripts counts, and anyone can send counts, up to 60
in 10 minutes from one address. A redirect to another language on arrival counts as `direct`.

After the first deployment of the counter, check that it sends no contact notice: open the site without using
the demo or the form, wait ten minutes, and confirm that no email arrived. In Monitor, Metrics, the table service
of the storage account, split `Transactions` by `API name`: expect `InsertOrMergeEntity` and `UpdateEntity`, and
no `InsertEntity` for those minutes.

## 4. Sign commits

Merges made on github.com are already signed by GitHub. To sign your local commits with an SSH key:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/id_signing
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_signing.pub
git config --global commit.gpgsign true
```

Add `id_signing.pub` at https://github.com/settings/ssh/new with the type "Signing Key". Once your commits
show as "Verified", you can add the "Require signed commits" rule to the rulesets `develop: checks and history`
and `main: checks and history`.

## 5. Business decisions

- Name: the site says MyAgentHere. The trademark risk is medium: search and register it before filing or printing
  anything. `docs/brand/README.md` explains the wordmark.
- Prices are set (`package-catalog.ts`) for the enquiry agent, the appointment agent and document reading, plus
  the monthly support. Their terms are in `docs/context/business.md`.
- Translations: before the first prod release, a fluent reader checks `web/src/locale/messages.en.xlf` and
  `messages.pt.xlf`, above all prices and legal text, and changes `state="translated"` to `state="reviewed"`
  on each target that is right. Until then the prod deployment stops at "Check reviewed translations".
- Domain: add it to the Static Web App, and to `customWebOrigins` in `infra/prod.bicepparam`.
- License: "all rights reserved" for now.

### Privacy page and terms of sale

`/privacidad` and `/terminos` are drafts. The prod deployment stops until every `[[...]]` placeholder is filled
and both are off `DRAFT_PAGES` (`site-addresses.ts`). Do it in `content/legal-content.ts`,
`content/terms-content.ts` and both translations.

The owner decides and fills in:

- Legal name, address, country, tax number and contact email of who sells and answers for the data.
- The mail provider used to answer requests, and where it keeps them.
- How long contact requests are kept. Proposal: 12 months from reception. Turning the deletion on is below.
- What you keep about customers outside the form (your mail), and for how long.
- Who answers access and deletion requests, and in how long. Whether the form gets a "privacy" reason.

A lawyer adds or checks:

- Governing law and jurisdiction, and liability limits.
- Consumer rights against the no-refund rule.
- Taxes and invoices.
- Legal basis, visitors' rights, international transfers (Chile, United States), minors, policy changes.
- Data processing for customers' own end users, above all clinics.

### Turning on the deletion of old contact requests

Nothing is deleted until you set `param contactRetentionMonths` in `infra/prod.bicepparam`; then the API deletes
older ones at start and daily. Deletion cannot be undone. State the same number, in months and digits, in the
retention sentence of the privacy page: the prod check compares them.

Condition to turn it on: a failed or missing run alerts nobody, so first create a monthly reminder in your
calendar to open the `ContactSubmissions` table (section 2) and read the row `retention` / `last-run`. `RanAt`
(UTC) must be less than two days old. Check it also the day after turning it on. If it is older or missing,
search the API logs for "Contact retention failed" and check that the app is running.

The row costs one write a day: USD 0.000503 per 10,000 writes in Chile Central, under one cent a year
([Azure Retail Prices API](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Storage'%20and%20productName%20eq%20'Tables'%20and%20armRegionName%20eq%20'chilecentral'),
read on 31 December 2026).

### An urgent fix while the pages are drafts

Do not merge a release of `develop` into `main`: the deployment would stop, and `main` would keep the check.
Production does not serve this site yet. A fix merged to `develop` reaches dev as always. For what prod does
serve, use the [urgent fix path](contributing.md#release-to-production): branch from `main`, which does not have
the check, and bring the commit to `develop` afterwards.

## 6. Live demo agent

[ADR 8](adr/0008-live-demo-agent-on-foundry.md) proposes gpt-5.4-mini (Data Zone Standard, `eastus2`) on Microsoft
Foundry, reached with the API's managed identity, so there is no key to add. Bicep creates the Foundry resource, the
model deployment and the role. Before the first deployment of the demo:

1. Approve the provider and model in ADR 8, or ask for Claude Haiku 5.5 instead (that one needs a key in Key Vault).
2. Register the provider: `az provider register --namespace Microsoft.CognitiveServices --wait`. Done 2026-12-18.
3. Quota: each environment uses 30,000 tokens per minute of the 200,000 that the subscription has for
   gpt-5.4-mini Data Zone Standard in `eastus2`. Nothing to request. The resource `jeffcristhlb-4789-resource` in
   `rg-aiagents-dev` was made by hand and is not used: delete it when you like, so nobody pays for it by mistake.
4. Let the deployment identities of section 1.2 also grant "Cognitive Services OpenAI User", so Bicep can give
   it to the API. Create the new assignment before you delete the old one (`az role assignment list --scope
<group>`), or the identity is left without it:

   ```bash
   set +H
   AI_ROLE=$(az role definition list --name 'Cognitive Services OpenAI User' --query '[0].name' -o tsv)
   CONDITION="${CONDITION//$TABLE_ROLE/$TABLE_ROLE, $AI_ROLE}" # CONDITION and TABLE_ROLE from section 1.2
   az role assignment create --assignee-object-id "$SP_ID" --assignee-principal-type ServicePrincipal \
     --role 'Role Based Access Control Administrator' --scope "$SCOPE" \
     --condition "$CONDITION" --condition-version 2.0
   ```

   Done for dev and prod on 2026-12-18.

5. In Cost Management, add a monthly budget of 40 USD on `rg-aiagents-prod` and 10 USD on `rg-aiagents-dev`,
   with email alerts at 50% and 100%. A budget only warns; the API's daily limit is what stops spending.
6. Read the page text that names Microsoft as the processor of what visitors type.

## 7. Appear in search engines (after buying the domain)

Only prod is indexed: every other build sends `X-Robots-Tag: noindex`. None of this guarantees a position.

1. Before anything else, have the domain added to the prod Static Web App and set as its default domain, and the
   deployment changed to use it as the site origin. Today canonical links and the sitemap use the
   `azurestaticapps.net` address (`webOrigin` in `infra/`).
2. [Search Console](https://search.google.com/search-console): add a Domain property and publish the DNS TXT record
   it shows. Under Sitemaps, submit `https://<domain>/sitemap.xml`.
3. In Settings, Search generative AI, check that the site is
   [included](https://support.google.com/webmasters/answer/16908024). Included is the default.
4. [Bing Webmaster Tools](https://www.bing.com/webmasters): import the site from Search Console
   ([how](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)) and check the sitemap is listed.
5. Google Business Profile: do not create one while the business works only online. Google requires
   ["in-person contact with customers during its stated hours"](https://support.google.com/business/answer/13763036)
   and lists "online-only businesses" as not eligible.
