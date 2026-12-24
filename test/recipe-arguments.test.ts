import {describe, expect, it} from "vitest";
import {recipeArguments} from "../shared/recipe-arguments";
import type {JustValue, RecipeParameter} from "../shared/recipes";

const NONE: JustValue = {kind: "none"};
const COMPUTED: JustValue = {kind: "computed"};
const text = (value: string): JustValue => ({kind: "text", text: value});
const parameter = (name: string, kind: RecipeParameter["kind"], initial: JustValue): RecipeParameter => ({name, kind, default: initial, flag: false});
const args = (...list: string[]) => ({ok: true, args: list});
const refused = (problem: string, name: string) => ({ok: false, problem, parameter: name});

describe("recipeArguments", () => {
  it("keeps spaces, quotes and dashes inside one argument", () => {
    const one = [parameter("a", "singular", NONE)];
    expect(recipeArguments(one, {a: ` it's "x"; --yes `})).toEqual(args(` it's "x"; --yes `));
  });

  it("refuses an empty required parameter, also one named like an object's own member", () => {
    expect(recipeArguments([parameter("a", "singular", NONE)], {a: ""})).toEqual(refused("missing", "a"));
    expect(recipeArguments([parameter("constructor", "singular", NONE)], {})).toEqual(refused("missing", "constructor"));
    expect(recipeArguments([parameter("a", "plus", NONE)], {a: "\n\n"})).toEqual(refused("missing", "a"));
  });

  it("takes each filled line of a variadic parameter as an argument", () => {
    expect(recipeArguments([parameter("a", "plus", NONE)], {a: "x y\n\nz\n"})).toEqual(args("x y", "z"));
    expect(recipeArguments([parameter("a", "star", NONE)], {a: ""})).toEqual(args());
    expect(recipeArguments([parameter("a", "plus", text("d"))], {a: ""})).toEqual(args());
  });

  it("refuses a value after one left for just to compute", () => {
    const parameters = [parameter("a", "singular", COMPUTED), parameter("b", "singular", text("eu")), parameter("c", "star", NONE)];
    expect(recipeArguments(parameters, {})).toEqual(args());
    expect(recipeArguments(parameters, {a: "", b: "us"})).toEqual(refused("gap", "a"));
    expect(recipeArguments(parameters, {a: "", b: "eu", c: "x"})).toEqual(refused("gap", "a"));
    expect(recipeArguments(parameters, {a: "1", c: "x"})).toEqual(args("1", "eu", "x"));
  });

  it("gives an emptied text default as an empty argument", () => {
    expect(recipeArguments([parameter("a", "singular", text("eu"))], {a: ""})).toEqual(args(""));
  });

  it("refuses a value without a parameter", () => {
    expect(recipeArguments([], {extra: "x"})).toEqual(refused("unknown", "extra"));
  });
});
