import {z} from "zod";
import type {JustValue, Recipe, RecipeQuestion} from "../shared/recipes.js";

/** Reads `just --dump --dump-format json` (SPEC-006). */

// Only what the panel uses: other fields differ between `just` versions.
const recipeSchema = z.object({
  name: z.string(),
  doc: z.string().nullable(),
  private: z.boolean(),
  // "private", {"group": "dev"}, {"confirm": null}, …
  attributes: z.array(z.union([z.string(), z.record(z.string(), z.unknown())])),
  dependencies: z.array(z.object({recipe: z.string()})),
  parameters: z.array(z.object({
    name: z.string(),
    kind: z.enum(["singular", "plus", "star"]),
    default: z.unknown(),
    long: z.string().nullish(),
    short: z.string().nullish(),
  })),
});

const dumpSchema = z.object({
  recipes: z.record(z.string(), recipeSchema),
  get modules() {
    return z.record(z.string(), dumpSchema).optional();
  },
});

type Dump = z.infer<typeof dumpSchema>;
type DumpRecipe = z.infer<typeof recipeSchema>;
/** `module`: the path a dependency's name starts from, "" or "tools::". */
type Placed = {recipe: DumpRecipe; module: string};

/** Every recipe by its full path, "build" or "tools::build". */
const placed = (dump: Dump, module: string): [string, Placed][] => [
  ...Object.values(dump.recipes).map((recipe): [string, Placed] => [module + recipe.name, {recipe, module}]),
  ...Object.entries(dump.modules ?? {}).flatMap(([name, inner]) => placed(inner, `${module}${name}::`)),
];

// A string is itself; any other expression comes as an array.
const justValue = (value: unknown): JustValue =>
  value === null || value === undefined ? {kind: "none"} : typeof value === "string" ? {kind: "text", text: value} : {kind: "computed"};

/** The questions of a recipe and of all it depends on: `--yes` answers every one of them, so none may go unseen. */
const questionsOf = (all: Map<string, Placed>, name: string): RecipeQuestion[] => {
  const paths = new Set([name]);
  // The loop also visits what it adds; a Set holds each path once, so it ends.
  for (const path of paths) {
    const {recipe, module} = all.get(path) ?? {recipe: null, module: ""};
    recipe?.dependencies.forEach((dependency) => paths.add(module + dependency.recipe));
  }
  return [...paths].flatMap((path): RecipeQuestion[] => {
    const recipe = all.get(path)?.recipe;
    if (recipe === undefined) {
      return [{recipe: path, question: {kind: "computed"}}]; // not in the dump: it may ask, so say so
    }
    // `[confirm]` and `[confirm("question")]` both come as an object.
    const attribute = recipe.attributes.find((candidate) => typeof candidate === "object" && "confirm" in candidate);
    return typeof attribute === "object" ? [{recipe: path, question: justValue(attribute.confirm)}] : [];
  });
};

/** The recipes of a dump without the private ones; a module's recipes stay out too. */
export const parseDump = (json: string): Recipe[] => {
  const dump = dumpSchema.parse(JSON.parse(json));
  const all = new Map(placed(dump, ""));
  return Object.values(dump.recipes)
    .filter((recipe) => !recipe.private)
    .map(({name, doc, attributes, parameters}) => ({
      name, doc,
      parameters: parameters.map((parameter) => ({
        name: parameter.name, kind: parameter.kind, default: justValue(parameter.default),
        flag: (parameter.long ?? parameter.short ?? null) !== null,
      })),
      confirm: questionsOf(all, name),
      groups: attributes.flatMap((attribute) => (typeof attribute === "object" && typeof attribute.group === "string" ? [attribute.group] : [])),
    }));
};
