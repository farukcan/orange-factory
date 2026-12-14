---
name: of-decide
description: Record a decision as a card and pick its kind - agent decision (yours to make), meeting decision (needs several agents) or human decision (the human decides). Use whenever you make or need a decision that outlives the current edit - choosing an approach, a dependency, a data shape, changing scope - and whenever something is costly to undo.
---

# Decisions

Every decision that matters is a card in `{{dir}}/`. Pick the kind first; the rules of each are in its
class's `index.md` (read it when in doubt).

| Kind | Folder | Who decides | Use for |
|---|---|---|---|
| Agent decision (AD) | `{{dir}}/agent-decisions` | you | your own area, undone within an hour, touches no one else's work |
| Meeting decision (MD) | `{{dir}}/meeting-decisions` | a meeting | affects several roles' work, important, no human needed |
| Human decision (HD) | `{{dir}}/human-decisions` | the human | product direction, scope, money, legal, anything costly to undo |

When unsure between two kinds, take the higher one (AD < MD < HD).

## Create the card

```sh
npx -y github:farukcan/orange-factory card new {{dir}}/<folder> "<title>"
```

It prints the new file's path (the next id, e.g. `HD-007`). Edit that file: fill the frontmatter and write the
body in the language of the project's other cards.

## Agent decision

Fill `session: ${CLAUDE_SESSION_ID}`, `agent` (your agent name, or `main`). Body: the decision, why, how to
undo it. Then go on at once.

## Meeting decision

Only a meeting takes one: run `/of-meeting` (or ask the human to start a meeting from the panel) with the
question as the agenda and the agents it concerns as participants.

## Human decision

1. Fill `session: ${CLAUDE_SESSION_ID}`, `priority` (low / normal / high), `options` (at least two, each with
   `title`, `pros`, `cons`) and `recommended` (the number of the option you recommend, from 1). When the human
   should see or hear an option to choose (art style, character, animation, sound, UI), give it `media`: paths from
   the project root or URLs of images, videos or sounds (several are fine); use the project's own assets when they
   exist. Body: context, why it matters, what waits for it; `![](/path)` shows media there too (a leading `/` is
   the project root). Never write `decision`, `note`, `decided_at` or `status: decided`: the panel writes them.
2. Do not wait. Tell the human in one line that HD-NNN needs them, then go on with work that does not depend
   on it. If nothing is left, end your turn.
3. The panel sends you a message when the human decides, starting with `[human-decision] HD-NNN`. It carries
   the decision (an option's title or the human's own answer) and their note. Read the card again and act on it.
