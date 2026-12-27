# Agent Core MVP (#642)

Independent TypeScript/Node.js service, no production deployment. Run Node 22 with npm install, npm test, npm start. Set AGENT_TOKEN to a random 32+ character secret; defaults bind to loopback. POST /brief with Bearer authentication returns source-labelled evidence. Unconfigured connectors produce synthetic demo evidence only. Optional Plane adapter uses a trusted HTTPS base URL, workspace/project and scoped API token. AWS adapter uses temporary role credentials, verifies the expected account before EC2 DescribeInstances, and performs no mutations.

Optional OpenAI-compatible summaries use INFERENCE_BASE_URL (base URL ending in /v1), INFERENCE_MODEL and optionally INFERENCE_API_KEY. The service sends no evidence to the model unless AGENT_MODEL_DATA_APPROVED=true is set explicitly. Remote endpoints require HTTPS; HTTP is allowed only for loopback hosts. Requests contain bounded source-labelled evidence, time out after 10 seconds, and have no retry or provider fallback. Model failures are reported as unavailable while the original evidence remains available.

Docker build -t agent-core:local . ; docker compose up. For Kubernetes, load/push the image, replace the image reference, create the agent-core-auth secret out of band, and render kubectl kustomize k8s/base. The default network policy denies traffic; use an isolated development cluster and port-forward. Live connector egress requires explicitly reviewed rules.

The OpenTofu blueprint uses OVHcloud's official ovh/ovh provider (2.26.x) and the ovh_cloud_instance Public Cloud API v2 resource. It authenticates with OVH_APPLICATION_KEY, OVH_APPLICATION_SECRET and OVH_CONSUMER_KEY from local environment variables or ~/.ovh.conf, with OVH_ENDPOINT=ovh-ca. The provider does not parse config/keys/ovh-admin.txt directly. Use a protected local environment or ~/.ovh.conf; never commit credentials. Supply an existing isolated Public Cloud service_name plus region, image/flavor, private network/subnet, security group and SSH key values. The CPU instance is private-network-only and protected from accidental destroy. GPU creation is disabled by default.

For a least-privilege consumer key after the project ID is known, scope access to /cloud/project/<PROJECT_ID>/* and /publicCloud/project/<PROJECT_ID>/*, with only the HTTP methods needed for reviewed plan/apply operations. Do not use account-wide order/payment routes for day-to-day instance management. Create or select the isolated Public Cloud project separately and supply its service_name before planning; project ordering is intentionally outside this compute blueprint. The provider's restricted consumer-key rules are documented in OVH's [official access-rules guide](https://github.com/ovh/terraform-provider-ovh/blob/master/docs/guides/order_consumer_key_access_rules.md); scope them to the project paths and omit account-wide order/payment routes. Review every plan before any apply. No automatic apply is configured.

Never commit live topology, credentials or state. K3s installation, private access, encrypted remote state and backups are later gates.

## Development secrets through the owned Infisical instance

The canonical Infisical URL is https://secrets.hashpass.tech. The owned development service is deployed behind source-allowlisted HTTPS; it is not an open public endpoint. A consumer-specific route and read-only identity still need verification before Agent Core can fetch live values. Until administrator MFA, closed signup, audit events, recovery controls, and that scoped identity are verified, run only synthetic fixtures and keep connector values out of local files. Do not add new HASHPASS integrations to the retired shared CIG service.

After those gates pass, local development can use the Infisical CLI to inject a development-only path into the Agent Core process:

```bash
export INFISICAL_DOMAIN=https://secrets.hashpass.tech
infisical login
infisical run --projectId="$INFISICAL_PROJECT_ID" --env=dev --path=/agents/ceo-companion -- npm start
```

Use the CLI after signing in with an MFA-protected human account for local development. For a non-interactive agent later, create a separate read-only machine identity for each agent and environment, scoped to that exact project/path. Set a short access-token lifetime and trusted source IPs where supported. Keep the machine-identity bootstrap credential outside Infisical; it is needed to retrieve secrets and cannot safely be stored only in the same system.

The development path may contain only disposable, revocable test values without production or customer access. Do not place production auth/signing keys, payment credentials, AWS/OVH control-plane credentials, Infisical recovery material, backup credentials, customer data, or production API tokens in the current instance. Keep AGENT_MODEL_DATA_APPROVED unset unless the evidence owner separately approves sending that data to the configured model.
