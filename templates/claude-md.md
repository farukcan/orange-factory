<!-- orange-factory:start -->
## Orange Factory

This project is run with Orange Factory (a local panel: `npx orange-factory`).

- Work is tracked as cards: markdown files with YAML frontmatter in the class folders under `{{dir}}/` (a class
  folder has `schema.yaml`, `index.yaml`, `index.md`; read `index.md` for its rules). Knowledge about the product
  is in `{{dir}}/knowledge/`: read it before you start.
- Open a card with `{{cli}} card new {{dir}}/<class> "<title>"`, never by picking an
  id yourself; follow `/of-card`.
- Decisions: `/of-decide` (agent, meeting or human decision). Meetings of agents: `/of-meeting`.
- Write cards in {{language}}.
- Put the project's commands (install, run, test, build) in a `justfile` as recipes, each with a doc comment; the
  panel lists and runs them on its Commands page.
<!-- orange-factory:end -->
