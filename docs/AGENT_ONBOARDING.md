# Adding a New Agent to PAAVerse

## Steps

### 1. Create `paaverse.json`

Add a `paaverse.json` file to your agent project root. See [AGENT_SPEC.md](./AGENT_SPEC.md) for the full schema.

Minimum required fields:

```json
{
  "$schema": "https://paaverse.ai/schema/agent-manifest-v1.json",
  "version": "1",
  "id": "your-agent-id",
  "name": "YourAgentName",
  "title": "Short Tagline",
  "domain": "finance",
  "status": "beta",
  "description": "What your agent does in one paragraph.",
  "personality": "First-person voice for the UI chat.",
  "greetings": ["Hello greeting 1", "Hello greeting 2"],
  "tech": {
    "language": "python",
    "stack": ["Python", "FastAPI", "PostgreSQL"]
  },
  "execution": {
    "type": "service",
    "entry": "docker compose up"
  },
  "channels": ["api", "dashboard"],
  "skills": ["Skill One", "Skill Two", "Skill Three"],
  "pricing": {
    "model": "monthly",
    "display": "₹5K/mo"
  }
}
```

### 2. Build the Registry

From the paaverse repo root:

```bash
node scripts/build-registry.js
```

This scans all agent directories for `paaverse.json` files, validates them, and generates `website-v2/registry.json`.

### 3. Verify Locally

Open `website-v2/index.html` in a browser and confirm your agent appears in the grid, is searchable via Cmd+K, and shows correct details in the modal.

### 4. Deploy

```bash
firebase deploy --only hosting
```

## Notes

- **Agent IDs** must be unique across the platform. Use the pattern `{domain-prefix}-{number}` (e.g. `fin-5`, `ecom-4`).
- **Domains**: `finance`, `content`, `ecommerce`, `marketing`, `education`, `travel`, `infra`
- **Execution types**: `service`, `trigger`, `cli`, `spa`, `streamlit`
- **Channels**: `api`, `webhook`, `slack`, `whatsapp`, `email`, `dashboard`
- The website falls back to inline defaults if `registry.json` fails to load.
