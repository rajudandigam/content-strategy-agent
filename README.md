# Content Strategy Agent

AI-powered content marketing strategy agent that analyzes competitor content, identifies gaps, enriches ideas with SEO metrics, and generates prioritized content calendars.

## Quick Start

```bash
npm install
cp .env.example .env
npm run demo
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run validate` | Typecheck + all tests |
| `npm run demo` | Run demo with mock adapters |
| `npm run test` | Run all tests |
| `npm run test:integration` | Integration tests |
| `npm run test:e2e` | End-to-end tests |
| `npm run build` | Compile TypeScript |

## Architecture

```
src/
├── types/content.ts       # Zod schemas and utility functions
├── adapters/              # LLM, scraper, SEO with fake implementations
├── agents/
│   ├── gap-analyzer.ts    # LLM-powered content gap analysis
│   ├── seo-optimizer.ts   # SEO metric enrichment
│   └── calendar-generator.ts  # Prioritization and calendar scheduling
├── index.ts               # ContentStrategyAgent orchestration
└── cli.ts                 # Demo entry point
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `OPENAI_API_KEY` | OpenAI API key (optional when `MOCK_TOOLS=true`) |
| `MOCK_TOOLS` | Use fake LLM/scraper/SEO adapters (default for tests and demo) |

## Opportunity Score

```
Opportunity Score = (Search Volume / (Difficulty + 1)) × Gap Multiplier
Gap Multiplier = 2.0 if competitor gap, 1.0 otherwise
```

## Tracing

Runs are traced with [agent-inspect](https://github.com/rajudandigam/agent-inspect):

```bash
npx agent-inspect list --dir ./.agent-inspect/content-strategy
```

## License

MIT
