<p align="center">
  <img src="docs/assets/hero.svg" alt="AI Labs. Put models under the microscope. Build prompts, compare models, inspect the evidence." width="100%" />
</p>

<h1 align="center">One workspace. Four ways to experiment with AI.</h1>

<p align="center">
  Part of <a href="https://devhub.lt/">devhub.lt</a>'s in-house development toolset, shared free with everyone.<br />
  A browser-based lab for prompt engineering, LLM evaluation, multimodal experiments, and structured outputs.
</p>

<p align="center">
  <a href="https://github.com/untitledlt/ai-labs/actions/workflows/ci.yml"><img src="https://github.com/untitledlt/ai-labs/actions/workflows/ci.yml/badge.svg" alt="CI workflow status" /></a>
  <img src="https://img.shields.io/badge/React_19-142633?style=flat-square&amp;logo=react&amp;logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-strict-142633?style=flat-square&amp;logo=typescript&amp;logoColor=3178C6" alt="Strict TypeScript" />
  <img src="https://img.shields.io/badge/Local--first-PouchDB-142633?style=flat-square" alt="Local-first with PouchDB" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-CEFA76?style=flat-square&amp;labelColor=142633" alt="PolyForm Noncommercial license" /></a>
</p>

<p align="center">
  <a href="https://devhub.lt/ai-labs/"><strong>Open AI Labs ↗</strong></a>
  &nbsp; · &nbsp; <a href="#the-toolkit">Explore the tools</a>
  &nbsp; · &nbsp; <a href="#under-the-hood">Under the hood</a>
  &nbsp; · &nbsp; <a href="#run-it-locally">Run locally</a>
  &nbsp; · &nbsp; <a href="https://devhub.lt/">Visit devhub.lt ↗</a>
</p>

---

## From “that looks good” to “let’s test it.”

The same prompt can behave differently across models, temperatures, and repeated calls.
AI Labs gives those experiments a home: compose requests, compare outputs side by side,
inspect reported cost and latency, and write checks for the behavior you care about.

Built in-house at [devhub.lt](https://devhub.lt/) to support everyday AI development,
AI Labs brings prompt iteration, model comparisons, and response checks into one toolset.
We share it freely so everyone can use the same tools in their own development workflow.
The workspace is free to access; model API usage may incur charges from your provider.

**Local-first. Multimodal. Provider-flexible. Built for hands-on experimentation.**

> [!TIP]
> **Taking a quick look?** Start with the eight built-in examples: support-ticket triage,
> function calls, prompt-injection testing, image generation, and image-to-JSON extraction.
> Loading an example creates a local editable copy; it makes no generation request and
> needs no credentials. Pick a compatible model and explicitly Submit or Start to run it.

<p align="center">
  <img src="docs/assets/workspace.png" alt="Actual AI Labs landing page showing its four tools and built-in examples, captured locally without credentials." width="100%" />
  <br />
  <sub>The real workspace, captured from a fresh local browser profile. No API key required to explore.</sub>
</p>

## The toolkit

| | Tool | What you can explore |
| :---: | --- | --- |
| 💬 | **Chat & prompt testing** | Compose conversations and function tools in JSON or form mode. Compare models, temperature, reasoning effort, and token limits. Inspect responses, tool calls, usage, cost, and timing. |
| 🎯 | **Structured decisions** | Ask yes/no, multiple-choice, and scoring questions about text and images. Compare typed answers and probability distributions across repeated calls. |
| 🎨 | **Image generation** | Start with a prompt and optional reference images. Compare model outputs, aspect ratios, resolutions, reported cost, and timing. |
| 🧾 | **Structured extraction** | Turn receipts, forms, and other images into JSON using your instructions and a JSON schema. Compare results across vision models. |

### Compare. Inspect. Iterate.

- **Model comparison:** configure multiple tasks, repeat calls, exclude tasks, and inspect
  results as they arrive. Tune concurrency and the interval between request starts.
- **LLM evaluation:** write JavaScript assertions against chat responses and see pass/fail
  results per check. Tests run off the UI thread with a two-second timeout per response.
- **Chat run history:** revisit timestamped output snapshots and task settings. Other tools
  save input configurations; their generated results remain in page memory.
- **Bring your own provider:** save named profiles with a server URL and API key, then
  switch between them. Chat supports OpenRouter and compatible chat-completion servers.
- **Browser-native persistence:** saved experiments live in PouchDB on IndexedDB.
  Optional sync connects to your own CouchDB-compatible server and is off by default.

> [!NOTE]
> **Local-first describes editing and storage.** Model calls need network access and may
> incur charges. Decisions, image generation, structured outputs, and model discovery
> each require the corresponding provider API; chat compatibility alone is not enough.

<details>
<summary><strong>Peek inside the chat batch workbench</strong></summary>

<p>
  <img src="docs/assets/prompt-workbench.png" alt="Actual chat batch editor with model settings, comparison rows, and a JavaScript response-test editor. No generation has been run." width="100%" />
</p>

This is the built-in function-call example before execution. Empty result cells are
intentional: the screenshot contains no fabricated model output or benchmark results.
Configure a provider and model to run it.

</details>

## Under the hood

AI Labs is a **React + TypeScript SPA** with a bundled UI workspace, a typed provider
adapter, local persistence, and a small paced batch queue. The application needs no
backend or account system; the optional experimental demo proxy is separate infrastructure.

<p align="center">
  <img src="docs/assets/architecture.svg" alt="Architecture: React workspaces, a paced batch queue, SDK adapter, selected provider, local PouchDB records, trusted response checks, and optional filtered CouchDB sync." width="100%" />
</p>

### Engineering worth a closer look

| Area | Implementation | Explore the source |
| --- | --- | --- |
| **Async orchestration** | A shared queue spaces actual request starts, bounds concurrency, and reports settled results incrementally. | [Batch runner](src/lib/batch-runner.ts) |
| **Typed API integration** | One OpenRouter SDK adapter translates application payloads and normalizes provider responses. | [Provider adapter](src/lib/openrouter-client.ts) |
| **Worker lifecycle** | Response checks use request IDs, per-response timeouts, and worker replacement after a timeout. | [Test runner](src/lib/test-runner.ts) · [Worker](src/lib/test-worker.ts) |
| **Local data ownership** | Revisioned PouchDB records, React Query hooks, and filtered optional replication; provider profiles and connection settings stay local. | [Database](src/db/client.ts) · [Sync filter](src/db/sync-filter.ts) |
| **Data migration** | Startup copies legacy storage before mounting the app, preserves revisions and tombstones, and keeps the original database as a backup. | [Storage migration](src/db/migrate-storage.ts) |
| **Shared interaction patterns** | A bundled UI kit, reusable record lists, batch controls, and unsaved-change guards support all four tools. | [UI kit](packages/ui-kit) · [Navigation guard](src/hooks/use-unsaved-changes.ts) |
| **Continuous verification** | CI installs from the lockfile, audits dependencies, runs ESLint and Vitest, and builds the typed application. | [CI workflow](.github/workflows/ci.yml) |

<details>
<summary><strong>The stack, at a glance</strong></summary>

| Layer | Technology |
| --- | --- |
| Application | React 19 · TypeScript with strict checking · Vite |
| Navigation | React Router 7 |
| UI system | Radix Themes · Lucide · CSS Modules · bundled `@untitled/ui-kit` |
| Code editors | CodeMirror |
| State & persistence | TanStack React Query · PouchDB · IndexedDB |
| Provider integration | `@openrouter/sdk` |
| Response checks | Native Web Workers · small Jest-like assertion API |
| Testing | Vitest · Testing Library · jsdom · fake-indexeddb |
| Tooling | Yarn Classic workspaces · ESLint · GitHub Actions · Dependabot |

</details>

### Turn expectations into checks

In a saved chat record, open **Multiple calls**, configure your tasks, and **Start**.
Then open the **Test suite** dock, write checks, and select **Run tests**. Each check
receives the first choice's message from a successful response.

```js
return [
  {
    name: 'returns a non-empty answer',
    fn: (message) => expect(message.content).toBeTruthy(),
  },
  {
    name: 'mentions the expected topic',
    fn: (message) => expect(message.content).toMatch(/checkout/i),
  },
];
```

> [!IMPORTANT]
> **Run only test code you trust.** The worker keeps evaluation off the UI thread, but
> can access IndexedDB and the network, including saved keys. See [Security](SECURITY.md).

## Run it locally

Use **Node.js 24.15+ in the 24.x line, or Node.js 26+**, and **Yarn Classic 1.22.22**.
With nvm, `nvm install` uses the checked-in `.nvmrc`.

```bash
git clone https://github.com/untitledlt/ai-labs.git
cd ai-labs
npm install --global yarn@1.22.22
yarn install --frozen-lockfile
yarn dev
```

Open **[localhost:5174/ai-labs/](http://localhost:5174/ai-labs/)**.

1. **Explore an example** from a landing-page card, or open a tool to create your own.
2. **Configure a provider** in Settings with your server URL and API key, then make it active.
   A fresh installation includes an OpenRouter profile with an empty key.
3. **Choose a compatible model** and explicitly Submit or Start when you're ready.

No `.env` file is required. The shared UI kit is bundled in [packages/ui-kit](packages/ui-kit)
as a Yarn workspace; installation needs no private repository access. Existing profiles
and records are preserved. The development server listens locally by default; use
`yarn dev --host 0.0.0.0` only when you intend to expose it to your network.

### Development commands

```bash
yarn typecheck    # application, bundled UI kit, and Vite configuration
yarn lint
yarn test         # application and bundled UI kit tests
yarn test:watch
yarn build        # type-check, then generate dist/
yarn preview      # local preview of dist/
```

GitHub Actions runs installation, a dependency audit, lint, tests, and the production
build on pushes, pull requests, and a weekly schedule. Dependabot checks package and
workflow updates.

<details>
<summary><strong>Dependency compatibility notes</strong></summary>

The lockfile includes patched dependency versions. A scoped Yarn resolution uses UUID
11.1.1 for PouchDB, replacing its vulnerable UUID 8 dependency; PouchDB uses the compatible
`v4()` API. A minimatch 11.0.1 override addresses GHSA-g3hv-75wg-m249 in lint tooling.
Yarn's version-range warnings for these overrides are expected; recheck compatibility
when updating their consumers.

</details>

## Deployment & data

<details>
<summary><strong>Host the static app</strong></summary>

The default base path is `/ai-labs/`, for `https://devhub.lt/ai-labs/`.
Run `yarn build` and upload the contents of `dist/` into the host's `/ai-labs/` directory.
Keep the generated `LICENSE` and `THIRD_PARTY_LICENSES.md` with the deployed assets.

- Redirect `/ai-labs` to `/ai-labs/`.
- Configure SPA fallback so routes such as `/ai-labs/agent/records`, `/ai-labs/settings`,
  and `/ai-labs/extract` serve `/ai-labs/index.html` on direct navigation.
- Serve `/ai-labs/assets/` as static files. Missing assets should return 404, not SPA HTML.
- When upgrading, redirect `/ai-test/` and nested paths to the corresponding `/ai-labs/`
  paths, preserving the query string. Keep the same origin to retain browser data.

To host at another path, including `/`, override the base for both build and preview:

```bash
APP_BASE_PATH=/llm-test/ yarn build
APP_BASE_PATH=/llm-test/ yarn preview
```

Use an absolute path with a trailing slash and configure fallback beneath that path.
`APP_BASE_PATH` configures routing and asset URLs; it is a build setting, not a secret.
Use static hosting for production. `yarn dev` and `yarn preview` are development tools.

The optional rsync helper loads `DEPLOY_TARGET` automatically from `.env` (ignored by Git).
Copy `.env.example` to `.env` and set your destination:

```dotenv
DEPLOY_TARGET=user@host:/var/www/ai-labs/
```

Then build and deploy:

```bash
yarn build:deploy
```

An exported or inline `DEPLOY_TARGET` overrides the value in `.env`.
Use `yarn deploy` to upload an existing build without rebuilding.

It mirrors `dist/` and removes stale destination files; use a dedicated deployment
directory. No SSH destination or credentials are bundled in the app.

The app has no server-side authentication; each visitor supplies their own provider key.
Provider servers must allow browser requests through CORS. Use a dedicated HTTPS origin:
other apps on the same host can access this browser database even from different paths.
See [SECURITY.md](SECURITY.md) for host response headers and deployment boundaries.

</details>

<details>
<summary><strong>Understand storage, sync, and privacy</strong></summary>

- **Local storage:** prompts, input images, saved configurations, chat history, provider
  profiles, and keys live in the browser. Keys in IndexedDB are **not encrypted**; masking
  only hides their display. Generated image, decision, and extraction results are not
  persisted with their configurations.
- **Provider requests:** model and pricing discovery can contact the active provider
  automatically after a key is configured. Generation sends prompts and images to that
  provider and may incur charges. Provider retention policies apply.
- **Optional sync:** off by default. Records, model history, and test-suite source can
  replicate to your CouchDB-compatible server. Provider profiles, keys, and connection
  settings stay on this device; configure them separately per device. Previously synced
  credentials can remain in remote revisions or backups; rotate affected credentials.
  Use a private, authenticated HTTPS server and trust everyone who can write to it.
- **Trusted code:** workers can access browser data and the network. Review suites,
  including synced code, before execution.
- **Backups:** clearing browser site data deletes local records. Other browser profiles
  and origins have separate stores. There is no automatic backup unless sync is configured.
- **History scope:** chat snapshots preserve outputs and task settings, not the exact
  prompt and test-suite source from each run.

On the first launch after the rename, AI Labs copies the legacy `ai-test-agent` database
into `ai-labs`, preserving records, providers, settings, revisions, and deletions. The
original database remains as a backup. Drafts and preferences move to `ai-labs:` without
overwriting newer values. Legacy demo profiles switch to
`https://g1.lt/home/api/v1/ai-labs/`; custom provider and sync URLs remain unchanged.
Migration completes before the app seeds or reads data.

See [SECURITY.md](SECURITY.md) and the [release review](docs/security-review.md) for
security reporting, findings, and verification.

</details>

<details>
<summary><strong>Experimental demo: examples, limits, and retention</strong></summary>

Eight bundled examples cover chat, function calls, the fictional prison prompt, Decisions,
text/reference image generation, and receipt/contact extraction. Loading creates a fresh
editable saved copy, preserves the selected provider and existing drafts, and never
generates a response. Startup adds missing example seeds on existing installations;
edited or deliberately deleted examples are preserved.

Demo access is experimental; proxy availability must be verified separately. The optional
proxy is separate infrastructure, outside this repository. The documented backend policy
uses a shared $0.20 weekly allowance per IP, a $0.02 maximum request cost, and text rate
ceilings of $0.50 input / $2.00 output per million tokens. Model discovery refreshes after
five minutes; Decisions uses its own catalog. Demo image controls offer supported 1K
settings and proxy-allowed aspect ratios. Unknown prices are shown as unknown.
Personal-key requests go directly to OpenRouter when using the standard OpenRouter profile.

Demo prompts, images, outputs, and plain IP addresses are stored by the demo server
without automatic expiration. Local example inspection sends none of these inputs to
that server. Generation requires backend model approval, verified cost bounds where
necessary, and a configured global daily budget. Frontend limits cannot replace these
server controls; see [demo backend requirements](docs/demo-backend-requirements.md).

</details>

## Keep exploring

[devhub.lt](https://devhub.lt/) · [Documentation index](docs/README.md) · [Codebase guide](docs/codebase-guide.md) ·
[Source map](docs/source-map.md) · [Security](SECURITY.md) ·
[Issues](https://github.com/untitledlt/ai-labs/issues)

## License

**Source-available · Noncommercial.** [PolyForm Noncommercial License 1.0.0](LICENSE)
applies to this repository, including its bundled UI kit. Third-party dependencies retain
their own licenses; production builds include notices in `THIRD_PARTY_LICENSES.md`.

---

<p align="center">
  <strong>Curiosity in. Evidence out.</strong><br />
  <sub>Part of <a href="https://devhub.lt/">devhub.lt</a> · Built in-house. Shared free with everyone.<br />
  Built by <a href="https://github.com/untitledlt">untitledlt</a></sub>
</p>
