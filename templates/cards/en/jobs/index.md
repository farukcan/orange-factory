# Jobs (JOB)

Concrete work, sized for an agent or a person to finish in one session.

## Writing rules

- The title starts with a verb: "Add the SSE channel".
- `doing` when you start, `blocked` when stuck (write why in the body), `review` while it waits for a person to review it, `done` when finished.
- Body: what to do and how to check it.
- New card: `{{cli}} card new {{dir}}/jobs "<title>"` (it picks the id and the file name).
