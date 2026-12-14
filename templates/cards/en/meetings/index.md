# Meetings (MTG)

Meetings where agents discuss an agenda in rounds. The moderator is a Claude session running the
`of-meeting` skill; it calls the participants as subagents, writes the minutes on this card and opens the
decisions as meeting-decisions (MD) and, when needed, human-decisions (HD) cards.

## Writing rules

- The body starts with the agenda; the moderator appends the minutes (round by round), then the outcome and
  `[[ID]]` links to the decisions it opened.
- `participants`: agent names from `.claude/agents`. `max_rounds`: most rounds; it ends earlier when they agree.
- `status`: planned → running (when the moderator starts) → done; cancelled when it stops halfway.
- "Start a meeting" in the panel opens the card and starts the moderator. By hand: open the card, then `/of-meeting MTG-NNN`.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/meetings "<title>"`.
