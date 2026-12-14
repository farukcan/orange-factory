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
- When an option is chosen by seeing it (a visual style, an animation, a sound), `media`: paths from the project root or
  URLs (png / jpg / gif / webp, mp4 / webm, mp3 / wav / ogg); the panel shows them under the option. `![](/path)` works in the body too (a leading `/` is the project root).
- `session`: the id of the session that opened the card (the panel messages it when decided). `priority`: low / normal / high.
- Body: the context, why it matters, what waits on the decision.
- `decision`, `note`, `decided_at` and `status: decided` are written by the panel, never by the agent.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/human-decisions "<title>"`.
