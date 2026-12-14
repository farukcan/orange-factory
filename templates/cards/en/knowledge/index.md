# Knowledge (KNW)

Lasting knowledge about the product and the project: what we build, for whom, on which stack, by which
principles. Agents read it before they start. One card per topic.

## Writing rules

- The title names the topic: "Product", "Audience", "Stack", "Design principles".
- Body short and current; an outdated card is not deleted: `status: outdated`, and the card that replaces it links it with `[[KNW-…]]`.
- New card: `npx -y github:farukcan/orange-factory card new {{dir}}/knowledge "<title>"` (it picks the id and the file name).
