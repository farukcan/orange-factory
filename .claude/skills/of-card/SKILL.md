---
name: of-card
description: Write or update an Orange Factory card - a markdown file with YAML frontmatter in a card class folder (specs, features, stories, jobs, plans, ideas, knowledge, decisions, meetings). Use whenever you create a card, change its fields or status, or link cards.
---

# Cards

The project tracks its work as cards under `docs/`. A class is a folder with `schema.yaml` (the frontmatter's
JSON Schema), `index.yaml` (id prefix, relations) and `index.md` (the class's writing rules: read it first).
A card is `<PREFIX>-<NNN>-<slug>.md` in that folder or a subfolder of it.

## New card

1. Run `npx -y orange-factory@0.1.7 card new docs/<class> "<title>"`. It picks the next id,
   writes the file with the schema's defaults and prints its path. Never pick an id or a file name yourself.
2. Fill the frontmatter fields the schema requires; leave the ones you do not know out rather than guessing.
3. Write the body by the class's `index.md` rules.

## Starting a card's work

`npx -y orange-factory@0.1.7 work start <CARD>` starts it in a new session in the card's own worktree and prints the session id; the panel
must be open. Use it only when asked to start a card. It can take minutes: do not run it again meanwhile. A session
started this way cannot start other work, nor can the sessions of the next stages that start by themselves after it.

## Editing

- Change fields in place, keep the others as they are. A relation field (see `index.yaml` `relations`) holds
  the id of a card in the target class, e.g. `plan: PLAN-004`.
- Link any card in the body with `[[ID]]`.
- Do not delete cards to undo them: use the class's status (`rejected`, `superseded`, `outdated`, …).
- When done, check them: `npx -y orange-factory@0.1.7 validate docs` (one line per error).
- Write in the project's language (`CLAUDE.md` names it).
