import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect, test, vi} from "vitest";
import type {Card} from "../shared/cards";
import {CardBody} from "../web/src/cards/CardBody";
import {en} from "../web/src/i18n/en";

vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {useI18n: () => ({lang: "en", t})};
});
vi.mock("../web/src/api", () => ({usePolled: () => ({data: null, error: null, reload: () => {}})}));

test("a card's body says it is loading until the file arrives", () => {
  const card = {path: "docs/jobs/JOB-1.md", modifiedAt: "2026-12-27"} as Card;
  expect(renderToStaticMarkup(createElement(CardBody, {card}))).toContain(en.loading);
});
