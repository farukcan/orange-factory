import type {RecipeParameter} from "./recipes.js";

/** From the fields of a recipe's parameters to the arguments `just` gets; the form and the server check by the same rules. */

/** `missing`: required and empty. `gap`: left for `just` to compute, but a later parameter is given. `unknown`: not a parameter of the recipe. */
export type RecipeArguments =
  | {ok: true; args: string[]}
  | {ok: false; problem: "missing" | "gap" | "unknown"; parameter: string};

/** What a parameter's field holds: what was typed, before that the default. */
export const fieldText = ({name, default: initial}: RecipeParameter, values: Record<string, string>): string =>
  Object.hasOwn(values, name) ? values[name] : initial.kind === "text" ? initial.text : "";

const argumentsOf = ({kind, default: initial}: RecipeParameter, text: string): string[] => {
  if (kind !== "singular") {
    return text.split("\n").filter((line) => line !== "");
  }
  // An emptied text default is an empty argument; without a text default, empty means not given.
  return text === "" && initial.kind !== "text" ? [] : [text];
};

export const recipeArguments = (parameters: RecipeParameter[], values: Record<string, string>): RecipeArguments => {
  const unknown = Object.keys(values).find((name) => !parameters.some((parameter) => parameter.name === name));
  if (unknown !== undefined) {
    return {ok: false, problem: "unknown", parameter: unknown};
  }
  const fields = parameters.map((parameter) => {
    const text = fieldText(parameter, values);
    const {default: initial} = parameter;
    return {parameter, args: argumentsOf(parameter, text), atDefault: initial.kind === "text" && initial.text === text};
  });
  const missing = fields.find(({parameter, args}) => args.length === 0 && parameter.default.kind === "none" && parameter.kind !== "star");
  if (missing !== undefined) {
    return {ok: false, problem: "missing", parameter: missing.parameter.name};
  }
  // Arguments go by place. Defaults at the end stay out, so that they do not close the gap of a computed one before them.
  const given = fields.slice(0, fields.findLastIndex(({args, atDefault}) => args.length > 0 && !atDefault) + 1);
  const gap = given.find(({args}) => args.length === 0);
  return gap === undefined
    ? {ok: true, args: given.flatMap(({args}) => args)}
    : {ok: false, problem: "gap", parameter: gap.parameter.name};
};
