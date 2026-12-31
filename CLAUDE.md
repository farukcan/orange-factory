<!-- orange-factory:start -->
## Orange Factory

This project is run with Orange Factory (a local panel: `npx orange-factory`).

- Work is tracked as cards: markdown files with YAML frontmatter in the class folders under `docs/` (a class
  folder has `schema.yaml`, `index.yaml`, `index.md`; read `index.md` for its rules). Knowledge about the product
  is in `docs/knowledge/`: read it before you start.
- Open a card with `npx -y orange-factory@0.1.7 card new docs/<class> "<title>"`, never by picking an
  id yourself; follow `/of-card`.
- Decisions: `/of-decide` (agent, meeting or human decision). Meetings of agents: `/of-meeting`.
- Write cards in Turkish.
- Put the project's commands (install, run, test, build) in a `justfile` as recipes, each with a doc comment; the
  panel lists and runs them on its Commands page.
<!-- orange-factory:end -->

## Repository rules

- `BENIOKU.md` is the Turkish translation of `README.md`: when one changes, update the other in the same commit.
