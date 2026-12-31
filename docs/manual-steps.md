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
- Prices: the three plans show "Precio según alcance" until you set them.
- Texts: the services, the work process and the plans are a draft. Check that they describe what you will offer.
- Translations: before the first prod release, a fluent reader checks `web/src/locale/messages.en.xlf` and
  `messages.pt.xlf`, above all prices and legal text, and changes `state="translated"` to `state="reviewed"`
  on each target that is right. Until then the prod deployment stops at "Check reviewed translations".
- Niche of the first package.
- Domain: add it to the Static Web App, and to `customWebOrigins` in `infra/prod.bicepparam`.
- How long to keep contact requests, and a privacy policy that says so.
- License: "all rights reserved" for now.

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

## 8. Customer agents

The agent service ([ADR 13](adr/0013-customer-enquiry-agents.md)) is off: `agentsStage` in `infra/agents-dev.bicepparam` and
`infra/agents-prod.bicepparam`. It has its own deployment, which runs after the website is live: if it fails, the run is red
and the website is already updated.

Every command below is for [Cloud Shell](https://shell.azure.com) in Bash mode. Run this first **each time you open it**, because
a new terminal forgets the variables. Those of things that do not exist yet stay empty. The other commands write
`${NAME:?}` so that they stop when a variable is empty: Azure takes an empty scope as the whole subscription.

```bash
set +H
ENV=dev # or prod
GROUP="rg-aiagents-$ENV"
VAULT=$(az keyvault list --resource-group "$GROUP" --query '[0].name' -o tsv)
ACCOUNT=$(az storage account list --resource-group "$GROUP" --query "[?starts_with(name, 'stagents')].name | [0]" -o tsv)
APP=$(az webapp list --resource-group "$GROUP" --query "[?starts_with(name, 'app-agents')].name | [0]" -o tsv)
ME=$(az ad signed-in-user show --query id -o tsv)
SCOPE=$(az group show --name "$GROUP" --query id -o tsv)
SP_ID=$(az ad sp list --display-name "github-ai-agents-web-$ENV" --query '[0].id' -o tsv)
NEW_ROLES='2a2b9908-6ea1-4ae2-8e65-a410df84e7d1, 4633458b-17de-408a-b874-0445c86b69e6' # Blob Data Reader, Secrets User
echo "vault=$VAULT storage=$ACCOUNT app=$APP me=$ME deployer=$SP_ID"
```

### 8.1 Price a month when it is on

| | dev | prod | Source |
| --- | --- | --- | --- |
| Compute: a second app on the plan there is | 0 (F1) | 0 more (the B1 is paid already, about 17.4 USD) | [App Service](https://azure.microsoft.com/pricing/details/app-service/linux/) |
| Storage: a few MB, two or three writes a message | under 0.05 USD | under 0.05 USD | [Table Storage](https://azure.microsoft.com/pricing/details/storage/tables/) |
| Vault: one read a key at each start, 0.03 USD for 10,000 | under 0.01 USD | under 0.01 USD | [Key Vault](https://azure.microsoft.com/pricing/details/key-vault/) |
| Audit log: capped at 0.1 GB a day; the first 5 GB a month are free | 0 | 0 | [Azure Monitor](https://azure.microsoft.com/pricing/details/monitor/) |
| **Azure** | **under 0.10 USD** | **under 0.10 USD** | estimate, not measured |

AI is apart, in the OpenAI account of the key: at most 1 USD a day for each agent.

Dev can run it, for short tries. F1 allows
[10 apps, 60 minutes of processor a day and 1 GB of memory](https://learn.microsoft.com/azure/azure-resource-manager/management/azure-subscription-service-limits#azure-app-service-limits)
for the whole plan, so the agents can use up the minutes of the dev API, and the app sleeps when idle. Everything goes to
`chilecentral`, like the API. That the region gives a vault and a log workspace to this subscription is not verified.

### 8.2 Prepare

Once for each environment. The deployment identity gets permission to give two more roles, by changing the condition it already
has. The first block changes nothing: check that the printed condition shows the two new roles in both of its lists.

```bash
for P in KeyVault OperationalInsights ManagedIdentity; do az provider register --namespace "Microsoft.$P" --wait; done
az role assignment list --assignee "${SP_ID:?}" --scope "${SCOPE:?}" --role 'Role Based Access Control Administrator' -o json |
  jq --arg table 0a9a7e1f-b9d0-4cc4-a60d-0319b160aaa3 --arg new "${NEW_ROLES:?}" \
    'if length != 1 then error("expected one assignment, found \(length)") else .[0] end
     | if (.condition | contains($new)) then . else .condition |= gsub($table; "\($table), \($new)") end' > ~/condition.json
jq -r .condition ~/condition.json
```

```bash
az role assignment update --role-assignment ~/condition.json --output none && rm ~/condition.json
```

Then change `agentsStage` to `'prepared'` in the agents file of the environment, in a pull request. To see what it would create
before merging, without changing anything:

```bash
git clone --depth 1 --branch '<branch of the pull request>' https://github.com/jeffrey-lovelace/ai-agents-web ~/what-if
az deployment group what-if --resource-group "${GROUP:?}" --parameters ~/what-if/infra/agents-${ENV:?}.bicepparam
rm -rf ~/what-if
```

### 8.3 Load the keys and an agent

After that deployment. Run the first block of this section again, so `VAULT` and `ACCOUNT` have a value. Give yourself access, only
while you load things:

```bash
VAULT_ID=$(az keyvault show --name "${VAULT:?}" --query id -o tsv)
ACCOUNT_ID=$(az storage account show --name "${ACCOUNT:?}" --resource-group "${GROUP:?}" --query id -o tsv)
az role assignment create --assignee-object-id "${ME:?}" --assignee-principal-type User --role 'Key Vault Secrets Officer' --scope "${VAULT_ID:?}" --output none
az role assignment create --assignee-object-id "${ME:?}" --assignee-principal-type User --role 'Storage Blob Data Contributor' --scope "${ACCOUNT_ID:?}" --output none
```

Wait about five minutes: a new role takes time, and until then the next commands answer Forbidden. The signing key is made once for
each environment. Doing it again ends every open conversation.

```bash
az keyvault secret set --vault-name "${VAULT:?}" --name signing-key --value "$(openssl rand -base64 32)" --output none
```

For each agent:

1. On your computer, run `new-agent` (see `AGENTS.md`), keep the password it shows and fill in the two files.
2. Compress its folder as `<name>.zip`, with the folder inside, and upload it to Cloud Shell (Manage files, Upload).
3. Load it. The key is typed without showing it, and is not saved in the history. Never send one in a chat, an email or a file.
   For our own test key, use an OpenAI project of its own with a
   [hard limit](https://developers.openai.com/api/docs/guides/spend-limits) of 5 USD.

   ```bash
   NAME='<name>'
   unzip -q ~/"${NAME:?}.zip" -d ~
   AGENT_ID=$(jq -er .id ~/"${NAME:?}/agent.json") && echo "agent ${AGENT_ID:?}"
   az storage blob upload-batch --auth-mode login --account-name "${ACCOUNT:?}" --destination agents \
     --destination-path "${NAME:?}" --source ~/"${NAME:?}" --overwrite --output none
   read -rsp 'OpenAI key: ' KEY; echo
   ```

   ```bash
   az keyvault secret set --vault-name "${VAULT:?}" --name "provider-key-${AGENT_ID:?}" --value "${KEY:?}" --output none
   unset KEY
   ```

4. Delete the copies in Cloud Shell, which keeps files between visits: they are the customer's information.
   If the terminal was opened again, set `NAME` first.

   ```bash
   rm -r ~/"${NAME:?}" ~/"${NAME:?}.zip"
   ```

When everything is loaded, take your own access away. Create it again the next time.

```bash
VAULT_ID=$(az keyvault show --name "${VAULT:?}" --query id -o tsv)
ACCOUNT_ID=$(az storage account show --name "${ACCOUNT:?}" --resource-group "${GROUP:?}" --query id -o tsv)
az role assignment delete --assignee "${ME:?}" --role 'Key Vault Secrets Officer' --scope "${VAULT_ID:?}"
az role assignment delete --assignee "${ME:?}" --role 'Storage Blob Data Contributor' --scope "${ACCOUNT_ID:?}"
```

### 8.4 Turn on

1. Publish the privacy text first, and add its address to the agents file of the environment for each language that has
   agents. Without it the app starts, but serves no agent of that language:
   `param agentsPrivacyUrls = { es: 'https://<site>/privacidad' }`
2. Change `agentsStage` to `'on'` in a pull request. The deployment ends with a test of the agent app.
3. Open the address that this prints, followed by `/test/<agent id>`, type the password and try it. Run the first block of
   this section again before it, so `APP` has a value.

   ```bash
   az webapp show --resource-group "${GROUP:?}" --name "${APP:?}" --query "join('', ['https://', defaultHostName])" -o tsv
   ```

Agents and keys are read when the app starts, so restart it after a change. The log says which agents were
rejected and why. Stop it with Ctrl + C.

```bash
az webapp log config --resource-group "${GROUP:?}" --name "${APP:?}" --docker-container-logging filesystem --output none
az webapp restart --resource-group "${GROUP:?}" --name "${APP:?}"
az webapp log tail --resource-group "${GROUP:?}" --name "${APP:?}"
```

### 8.5 Turn off

At once: `az webapp stop --resource-group "${GROUP:?}" --name "${APP:?}"`. A later deployment might start it, so to take it away:

1. Change `agentsStage` to `'off'` in a pull request, or the next deployment creates the app again.
2. A deployment never deletes, so delete the app by hand. Keep the option, which protects the plan of the website:
   `az webapp delete --resource-group "${GROUP:?}" --name "${APP:?}" --keep-empty-plan`
3. Revoke the test key in OpenAI. That stops it at once, wherever it is stored.
4. Take back what 8.2 gave to the deployment identity. Only with the stage `off`: any other deployment of the agents needs it.
   The first block changes nothing, and the printed condition must not show the two roles.

   ```bash
   az role assignment list --assignee "${SP_ID:?}" --scope "${SCOPE:?}" --role 'Role Based Access Control Administrator' -o json |
     jq --arg new "${NEW_ROLES:?}" \
       'if length != 1 then error("expected one assignment, found \(length)") else .[0] end
        | .condition |= gsub(", " + $new; "")' > ~/condition.json
   jq -r .condition ~/condition.json
   ```

   ```bash
   az role assignment update --role-assignment ~/condition.json --output none && rm ~/condition.json
   ```

The storage and the vault stay and cost cents. If you delete the vault, Azure keeps it for 90 days and nobody can shorten that:
its name stays taken, so recover it with `az keyvault recover --name '<name of the vault>'` before turning the agents on again.
