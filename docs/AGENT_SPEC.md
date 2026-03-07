# PAAVerse Agent Manifest Specification (v1)

Every agent project in the PAAVerse ecosystem declares itself via a `paaverse.json` file at its project root. This file is the **single source of truth** for the platform — the build script compiles all manifests into a unified `registry.json` that the website reads.

## File Location

```
your-agent-project/
├── paaverse.json      ← manifest file
├── src/
├── ...
```

## Full Schema

```json
{
  "$schema": "https://paaverse.ai/schema/agent-manifest-v1.json",
  "version": "1",

  "id": "blinkit-analyser",
  "name": "BlinkitAnalyser",
  "title": "Quick Commerce Intelligence",
  "domain": "ecommerce",
  "status": "live",

  "description": "Built in Rust for speed. Scrapes Blinkit across warehouses...",
  "personality": "I track inventory and pricing across Blinkit warehouses...",
  "greetings": ["Blinkit pipeline is hot. Which category?", "..."],

  "tech": {
    "language": "rust",
    "framework": "axum",
    "stack": ["Rust", "PostgreSQL", "Redis", "RocksDB", "NATS"],
    "llm": null
  },

  "execution": {
    "type": "service",
    "port": 8080,
    "health": "/health",
    "docker": true,
    "entry": "docker compose up"
  },

  "api": {
    "base": "/api/v1",
    "auth": "none",
    "endpoints": [
      { "method": "GET", "path": "/products", "desc": "List tracked products" }
    ],
    "websocket": null,
    "streaming": false
  },

  "channels": ["api", "slack", "webhook", "email", "dashboard"],

  "skills": ["Blinkit Scraping", "Inventory Tracking", "Price Monitoring"],

  "metrics": {
    "tasks_done": 5100,
    "rating": 4.9,
    "uptime": 99.2
  },

  "pricing": {
    "model": "monthly",
    "amount": 10000,
    "currency": "INR",
    "display": "₹10K/mo",
    "trial_days": 7
  },

  "links": {
    "repo": "https://github.com/pulinpathneja/blinkit-analyser",
    "docs": null,
    "demo": null
  }
}
```

## Field Reference

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `version` | `"1"` | Manifest spec version |
| `id` | `string` | Unique kebab-case identifier (e.g. `blinkit-analyser`) |
| `name` | `string` | Display name (PascalCase, e.g. `BlinkitAnalyser`) |
| `title` | `string` | Short tagline (e.g. `Quick Commerce Intelligence`) |
| `domain` | `string` | One of the domain values below |
| `status` | `"live" \| "beta" \| "dev"` | Current launch status |
| `description` | `string` | One-paragraph description of what the agent does |
| `personality` | `string` | First-person voice used in the UI |
| `greetings` | `string[]` | 2-3 random chat greetings |
| `tech` | `object` | Technology details (see below) |
| `execution` | `object` | How the agent runs (see below) |
| `channels` | `string[]` | Delivery channels (see values below) |
| `skills` | `string[]` | 3-5 capability tags |
| `pricing` | `object` | Pricing details (see below) |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `api` | `object` | API endpoint documentation |
| `metrics` | `object` | Usage metrics (`tasks_done`, `rating`, `uptime`) |
| `links` | `object` | External links (`repo`, `docs`, `demo`) |

### `tech` Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `language` | `string` | Yes | Primary language (`python`, `go`, `rust`, `typescript`, `react`) |
| `framework` | `string` | No | Primary framework (e.g. `fastapi`, `axum`, `express`) |
| `stack` | `string[]` | Yes | Full tech stack for display |
| `llm` | `string \| null` | No | LLM used, if any (e.g. `gpt-4`, `claude`, `gemini`) |

### `execution` Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | `string` | Yes | One of the execution types below |
| `port` | `number` | No | Port for services |
| `health` | `string` | No | Health check endpoint path |
| `docker` | `boolean` | No | Whether Docker is used |
| `entry` | `string` | No | Command to start the agent |

### `pricing` Object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `model` | `string` | Yes | `monthly`, `per-use`, `free` |
| `amount` | `number` | No | Price in smallest unit |
| `currency` | `string` | No | Currency code (e.g. `INR`) |
| `display` | `string` | Yes | Human-readable price (e.g. `₹10K/mo`) |
| `trial_days` | `number` | No | Free trial period |

## Execution Types

| Type | Description | Examples |
|------|-------------|----------|
| `service` | Always-on HTTP/WS server | BlinkitAnalyser, MarketIntel, FreeRouter, TradePlatform |
| `trigger` | Cron/scheduler-based | DramaSeries, CricketStats |
| `cli` | Run-once pipeline tool | polymarket_logic |
| `spa` | Client-side only (React/static) | Meme Panchayat |
| `streamlit` | Streamlit UI application | LuggageCheck |

## Domain Values

| Domain | Description |
|--------|-------------|
| `finance` | Trading, markets, predictions |
| `content` | Video, comedy, media generation |
| `ecommerce` | Product tracking, price intelligence |
| `marketing` | Social media, automation, growth |
| `education` | Learning, tutoring, courses |
| `travel` | Compliance, booking, logistics |
| `infra` | Developer tools, routing, research |

## Channel Values

| Channel | Description |
|---------|-------------|
| `api` | REST/GraphQL API access |
| `webhook` | Outbound webhook notifications |
| `slack` | Slack bot/integration |
| `whatsapp` | WhatsApp messaging |
| `email` | Email reports/alerts |
| `dashboard` | Web dashboard UI |

## Build Process

The build script (`scripts/build-registry.js`) scans for all `paaverse.json` files, validates them, and compiles into `website-v2/registry.json`. See [AGENT_ONBOARDING.md](./AGENT_ONBOARDING.md) for the full workflow.
