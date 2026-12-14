# Human decisions (HD)

Decisions that shape the product and are costly to undo. The agent does not decide: it prepares the options,
recommends one and leaves the decision to the human in the panel. While it waits it goes on with work that
does not depend on the decision.

## When HD

- Scope, audience, pricing, brand, legal matters.
- Architecture or data decisions that would take days to undo, public API contracts.
- Choices that spend money or tie the project to an outside service.
- Questions a meeting could not settle, or decided need the human's approval.

## Writing rules

- The title as a question: "Which payment provider?"
- `options`: at least two, each with `pros` / `cons`. `recommended`: the position of the recommended option (from 1).
- `session`: the id of the session that opened the card (the panel messages it when decided). `priority`: low / normal / high.
- Body: the context, why it matters, what waits on the decision.
- `decision`, `note`, `decided_at` and `status: decided` are written by the panel, never by the agent.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/human-decisions "<title>"`.
