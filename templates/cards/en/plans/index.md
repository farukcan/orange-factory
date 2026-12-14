# Plans (PLAN)

Milestones and release plans. Each plan is a span of time; jobs and features belong to a plan.

## Writing rules

- The title starts with the milestone name: `M2 · Claude sessions`.
- `start` / `end` as `YYYY-MM-DD` when known; empty otherwise.
- Only one plan is `active` at a time.
- Body: scope (as a list) and the definition of done.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/plans "<title>"` (it picks the id and the file name).
