# Meeting decisions (MD)

Important decisions that concern several agents but do not need the human. Made only in a meeting
(`of-meeting`) and valid at once. The human may contest one in the panel: the card becomes `contested`,
`contest_note` is written and the meeting's moderator session gets a message.

## When MD

- Technical direction or shared rules that affect several roles (e.g. architect + developer + qa).
- Changes to the process, the division of work or the priorities.
- Decisions that can be undone but reach beyond one agent's area.

## Writing rules

- The title is the decision itself: "API versions live in the URL".
- `meeting`: the meeting that decided. Body: the decision, why, the participants' objections, the work it affects.
- A decision that changes later is not deleted: `status: superseded`, and the new card links the old with `[[MD-…]]`.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/meeting-decisions "<title>"`.
