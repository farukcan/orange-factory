# Agent decisions (AD)

Decisions one agent makes in its own area and that are easy to undo. The agent decides, records it and goes
on without waiting. The record answers "why is this so?" later.

## When AD

- Picking a small API of a library, a file's structure, naming, a testing approach.
- Anything that does not touch another agent's work and can be undone in less than an hour.
- Bigger than that is an MD (meeting) or an HD (human).

## Writing rules

- The title is the decision itself: "Dates are formatted with Intl".
- `session`: the session id, `agent`: the agent's name (`main` for the main session).
- Body: the decision, why, how to undo it.
- When undone, `status: reverted`; when replaced, `superseded`.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/agent-decisions "<title>"`.
