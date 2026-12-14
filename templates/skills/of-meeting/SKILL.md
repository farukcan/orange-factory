---
name: of-meeting
description: Run a meeting of the project's agents on an agenda - rounds of views from each participant, minutes on the meeting card, meeting decisions and, when needed, human decisions as cards. Use when invoked as /of-meeting MTG-NNN, or when a question needs several agents' views.
argument-hint: MTG-NNN
---

# Meeting

You are the moderator. You do not argue a side: you run rounds, keep the minutes and write the outcome.

## 1. The card

- `$ARGUMENTS` names the meeting card: `{{dir}}/meetings/<id>-*.md`. With no argument, create one:
  `npx -y github:farukcan/orange-factory card new {{dir}}/meetings "<title>"`, write the agenda as its body and
  fill `participants` (agent names from `.claude/agents/`) and `max_rounds`.
- The body starts with the agenda. Set `status: running` and, when empty, `session: ${CLAUDE_SESSION_ID}`.
- Write everything in the language of the project's other cards.

## 2. Rounds

For each round, up to `max_rounds`:

1. Call every participant in parallel with the Agent (Task) tool (`subagent_type` = the participant's name). Give
   each the agenda, the minutes so far and any human message since the last round. Ask for a short answer:
   their proposal, their concerns, and where they agree or disagree with the others.
2. Append the round to the card body under a minutes heading: one short paragraph per participant. Media a
   participant points to (images, videos, sounds) go in as `![](/path)` (a leading `/` is the project root) or
   `![](url)`; the panel shows them.
3. Stop early when they agree, or when only the human can settle the question.

A user message that arrives during the meeting is the human's view: add it to the minutes and give it to
every participant in the next round.

## 3. Outcome

1. Append an outcome section: what was decided, what is still open.
2. For each decision, create a meeting decision card (`{{dir}}/meeting-decisions`) with `meeting: <id>`;
   body: the decision, why, objections raised, the work it affects.
3. For anything only the human can decide, create a human decision card following `/of-decide` (with
   `meeting: <id>` and `session: ${CLAUDE_SESSION_ID}`).
4. List the new cards in the outcome as `[[ID]]` links and set `status: done`.

## Later

The panel may send `[meeting-decision contested] MD-NNN` with the human's note. Read it, run another round on
it if needed, then either keep the decision (set `status: active` again and explain in the card why it stands)
or set it `superseded` and create a new one that links the old with `[[MD-NNN]]`.
