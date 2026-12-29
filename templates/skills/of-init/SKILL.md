---
name: of-init
description: First interview of an Orange Factory project - asks the human what is missing, writes the product knowledge as cards, opens the project's first human decisions and proposes project-specific agents. Use when invoked as /of-init (the panel's Init starts it with the form's answers).
argument-hint: answers from the Init form
---

# Project interview

The panel has installed the card classes under `{{dir}}/`, the agents in `.claude/agents/` and the Orange Factory
block in `CLAUDE.md`. The human's first answers: $ARGUMENTS

Write everything in the project's language (`CLAUDE.md` names it). Follow `/of-card` for every card.

## 1. Ask

Read the answers, `CLAUDE.md`, the class rules (`{{dir}}/*/index.md`) and the repository (README, manifest
files, source layout) if there is one. Then ask the human what is still missing, at most five questions at a
time, each short and specific: what the product does, for whom, what success looks like, constraints, what is
already decided. Stop asking when another answer would not change the cards.

## 2. Knowledge

Write one knowledge card (`{{dir}}/knowledge`) per topic: Product, Audience, Stack, Principles, and any other
topic the answers warrant. Short and factual; what is not known yet is said so.

## 3. First decisions

For each question only the human can settle (scope of the first release, audience, pricing, brand, a costly
technical choice), open a human decision card following `/of-decide`, with options and your recommendation.
Do not wait for them.

## 4. Agents

The catalog agents are in `.claude/agents/`. Propose agents this project needs beyond them (e.g. a domain
expert), each in one line. Create those the human accepts as `.claude/agents/<name>.md` with frontmatter
`name`, `description` (when to use it), `model`, then a short role prompt like the others.

## 5. Close

Sum up in a few lines: the cards written, the decisions waiting, the agents added, and what the human should
do next (decide the pending human decisions in the panel's Decisions page).

Work started from a card runs in a git worktree, which holds only what is committed. Also tell the human: if the
folder is not a git repository, run `git init`; then commit what Init and this interview wrote (`{{dir}}/`,
`.claude/agents/`, `.claude/skills/`, `.claude/settings.json`, `CLAUDE.md`, `.orange-factory/`), or no worktree can be opened and the agents do not reach it.
