# Orange Factory

Türkçe: [BENIOKU.md](BENIOKU.md)

<img width="1752" height="2336" alt="Concept" src="https://github.com/user-attachments/assets/4fd86b25-6cf2-46c7-b003-dc34b4735d41" />


An **agentic project panel** that you add to a project folder with `npx` and that works with Claude Code. It keeps
work, decisions and product knowledge inside the project as markdown cards with a schema. It watches and manages
Claude Code sessions, and sets up in the project the structure in which agents and the human work together (agent
roles, skills, decision flow).

- The panel code lives in the npm package; only data is written to the project (`.orange-factory/`, `.claude/`, card folders).
- It is local: it listens on `127.0.0.1` only, needs no account or server, and sends no requests outside.
- The interface is in Turkish and English.

Detailed design and decisions: [docs/spec.md](docs/spec.md) (Turkish).

## What it does

| Section | Job |
|---|---|
| **Cards** | Every folder that contains a `schema.yaml` is a card class and shows up in the panel as a tab by itself. Table, kanban (drag and drop, Alt+←/→; the first 20 cards of a column, "Show all"), tree and timeline views. The card page has a form built from the schema or the raw markdown, links and backlinks, `[[ID]]` wiki-links, validation errors, backups. |
| **Overview** | Recently changed and invalid cards, active sessions, pending permissions and human decisions, spend and limit summary. "Set up the project" if Init has not run. |
| **Decisions** | Pending human decisions are answered in place with a form; the decision goes as a message to the session that opened the card. Meeting and agent decisions. |
| **Sessions** | The project's sessions from all Claude accounts: timeline (messages, tool cards, diffs, images), subagents, context analysis. Start a session from the panel (account, model, agent, permission mode), approve permissions and answer questions, send a message to a session in a terminal. Search in names and messages; a result jumps to that message. |
| **Working from a card** | "Start" on a card: the agent works in its own git worktree (branch `of/<CARD>`), so several jobs run at once. Cards stay shared, writing to the code in the main folder is blocked, and when the turn ends the card moves to `review`. "Review": criteria and diff side by side, sent back with a note. "Merge" makes the work a single commit, conflicts do not reach the main folder; "Discard" deletes it but keeps a copy in a hidden git ref ([spec §4](docs/spec.md#karttan-çalışma-worktree), Turkish). |
| **Agent & Skill** | Lists and edits project and user level agents and skills; creates a new one empty, from the catalog or with Claude. When the package is updated, shows the changed templates as diffs and updates them with "Apply all". |
| **Files** | Project tree, search by name and content (Aa / whole word / regex; a result opens with its line selected), Monaco editor, visual editor and preview for markdown (frontmatter card, mermaid, code highlighting, image/video/audio, lightbox), backup before saving and restore. |
| **Git** | Changes and diff, stage, commit, push, branch, history. |
| **Spend · Accounts** | Tokens and cost per session and model; the 5-hour and 7-day limits of the accounts. |
| **Flow** | The stages of every card class, the agent per stage and the transitions in one table; saving writes `schema.yaml` and `index.yaml`. In a marked stage the agent starts by itself when the previous turn ends ([spec §3.2](docs/spec.md#32-sınıf-klasörü), Turkish). |
| **Commands** | The recipes of the `justfile` in the project root: name, parameters, description, group. Needs [`just`](https://just.systems). Run, Stop, live output; a recipe that takes parameters or asks for confirmation opens a modal ([spec §7](docs/spec.md#7-panel-yapısı), Turkish). |
| **Sessions mentioning a card** | The card page lists by itself the sessions whose messages contain the card id; a result jumps to that message ([spec §4](docs/spec.md#4-claude-oturumları), Turkish). |
| **Theme** | System / Light / Dark, at the bottom of the sidebar; System follows the operating system's theme. |
| **Project switcher** | If panels of other projects are also open, the project name in the sidebar turns into a list that takes you to the chosen panel ([spec §7](docs/spec.md#7-panel-yapısı), Turkish). |

Secret files (`.env*`, `.npmrc`, `.netrc`, `*.pem`, `*.key`, SSH keys…), `.git` and `node_modules` are never shown,
opened or written by the panel ([spec §7](docs/spec.md#7-panel-yapısı), Turkish).

## Installation

Requirements: Node ≥ 22; for sessions, [Claude Code](https://docs.claude.com/en/docs/claude-code) (`claude` on the PATH).

```sh
cd <project>
npx orange-factory
```

If started from a terminal, the panel also opens the browser. The port is derived from the project path (4300–4999),
so the same project always opens at the same address.

Working from a card (worktree) needs a git repository with at least one commit: if the folder is not a repository,
run `git init`, and after Init commit the files it wrote (card folder, `.claude/agents/`, `.claude/skills/`, `.claude/settings.json`, `CLAUDE.md`, `.orange-factory/`); agents that are
not committed do not reach the worktree.

On first launch the Overview says **Set up the project**. The Init form copies the card classes, agent roles and
`of-*` skills you choose into the project, adds a marked block to `CLAUDE.md` and starts the `/of-init` interview
session. In that session Claude asks for the missing product knowledge, writes it to cards and opens the project's
first human decisions.

The catalog shipped with the package:

- **Card classes** (TR / EN): `specs`, `features`, `stories`, `jobs`, `plans`, `ideas`, `knowledge`, decision and
  meeting classes.
- **Agent roles**: architect, designer, developer, product-manager, qa, researcher.
- **Skills**: `of-card` (writing cards), `of-decide` (decisions), `of-meeting` (meetings), `of-init` (first interview).

## Card system

A card class is any folder that holds these three files; the cards are the markdown files in the same folder:

```
docs/ideas/
├── schema.yaml     # JSON Schema of the frontmatter (YAML)
├── index.yaml      # title, id prefix, icon, views, kanban field, link targets, sidebar counter (badge)
├── index.md        # writing rules of the class (agents read it before writing a card)
└── IDEA-001-gorsel-lightbox.md
```

```markdown
---
title: Image lightbox in the preview
status: accepted
created: 2026-12-14
---

Clicking an image in the markdown preview should open it large.
```

The CLI assigns the id and the file name (`card new`); agents open cards with this command too. Subfolders define the
hierarchy. The panel updates live when cards change on disk. Details: [spec §3](docs/spec.md#3-kart-sistemi) (Turkish).

## Decisions and meetings

| Type | Prefix | Who decides | When |
|---|---|---|---|
| Agent decision | `AD` | A single agent | The agent's own area, minor, reversible |
| Meeting decision | `MD` | A meeting of agents | Important, concerns several agents, needs no human |
| Human decision | `HD` | The human | Affects the future of the product, costly to undo |
| Meeting | `MTG` | — | Agenda, participants, minutes |

With `of-decide`, agents choose which type applies and open the card. "Start a meeting" opens an MTG card and a
moderator session that runs `/of-meeting`; the agents give their views in rounds, and the meeting is followed live on
the card page. Details: [spec §5](docs/spec.md#5-kararlar-ve-toplantılar) (Turkish).

## CLI

```sh
npx orange-factory                                # start the panel (serve)
npx orange-factory validate [path]                # validate cards against schema and links; exit 1 on errors
npx orange-factory card new docs/ideas "Title"    # open a card with the next id, print its path
npx orange-factory work start JOB-012             # start the card's work in a worktree on the open panel, print the session id
npx orange-factory hooks install                  # hooks for messaging terminal sessions from the panel
npx orange-factory decisions install [folder] [tr|en]  # decision + meeting classes, of-decide / of-meeting
npx orange-factory --version
npx orange-factory --help                         # usage line (-h works too)
```

`work start` works while the project's panel is open and uses the defaults of the "Start" dialog. With more than one
Claude account, `--account ~/.claude-<name>` is required. Agents can use it too; a session they start, and the
sessions that start by themselves along its chain, cannot start another job. The next stage starts by itself, just
as it does for a human.

The agents' card command is `node .orange-factory/cli.mjs`; the package version is pinned in that file only. A panel
opened with a new version lists the file as an update. Commit the file: worktrees get it from git.
Details: [spec §8](docs/spec.md#8-cli) (Turkish).

## Security

The panel has no password; it reads and writes files and starts Claude sessions. Therefore:

- It listens on `127.0.0.1` only. A different `Host` (DNS rebinding), requests coming from other sites and writes
  from other origins are rejected. The one exception: opening this panel's page from another local panel (project switcher).
- Project files are served with `Content-Security-Policy: sandbox`: HTML or SVG in the project cannot run scripts in
  the panel.
- In a worktree session started from a card, Bash runs in the Claude Code sandbox. It prevents accidents; it is not a
  security boundary.
- Paths and symlinks that lead outside the project are rejected. Saving is version checked and takes a backup first.

## Development

```sh
npm install          # the prepare script builds server + web into dist/
npm run panel        # build and start the panel for this repo
npm test             # vitest
npm run typecheck    # web + server tsconfigs
```

| Folder | Contents |
|---|---|
| `bin/` | CLI entry point |
| `server/` | Hono server: files, cards, sessions, git, catalog, hooks |
| `web/` | Vite + React 19 panel |
| `shared/` | Types and pure functions shared by server and web |
| `templates/` | The catalog Init copies: card classes, agents, skills, `CLAUDE.md` block |
| `test/` | vitest |
| `docs/` | This repo's own cards (Turkish): plans, features, specs, stories, jobs, ideas, decisions, meetings |

The repo tracks its own work with its own panel: every milestone is a `PLAN`, its work items are `JOB` cards.

**Release:** every push to main goes through typecheck, test and build in CI (`.github/workflows/ci.yml`); then the
patch version is bumped and published to npm (trusted publishing, no token, with provenance). CI makes the version
commit, so `git pull` is needed before pushing. Details: [spec §8](docs/spec.md#8-cli) (Turkish).

## Architecture

```mermaid
flowchart LR
  cli["bin/orange-factory.js<br/>serve · validate · card new · work start · hooks install · decisions install"] --> server["server/ (Hono, dist/server)"]
  cli -->|"decisions install"| catalog
  server -->|"/api/files · /api/cards · /api/git"| files["project files + card classes"]
  server -->|"/api/decisions · /api/meetings"| files
  server -->|"/api/init · /api/agent-skills · /api/catalog/updates"| catalog["templates/ catalog<br/>classes · agents · skills"]
  catalog -->|"Init · decisions install (tracked copy)"| files
  server -->|"/api/events (SSE, fs.watch)"| web
  server -->|"static"| web["web/ (Vite + React, dist/web)"]
  server -->|"/api/sessions: read and search transcripts, start claude -p"| claude["Claude Code<br/>~/.claude*/projects"]
  claude -->|"permission bridge MCP"| server
  hooks[".orange-factory/hooks<br/>panel-inbox · panel-wait"] -->|"inbox queue"| claude
```

## License

MIT
