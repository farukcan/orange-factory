import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect, test, vi} from "vitest";
import type {AccountUsage, LimitWindow} from "../shared/sessions";
import {AccountLimits} from "../web/src/pages/AccountLimits";

const served = vi.hoisted(() => ({data: [] as unknown[]}));

vi.mock("../web/src/i18n/context", async () => {
  const {en: t} = await import("../web/src/i18n/en");
  return {useI18n: () => ({lang: "en", t})};
});
vi.mock("../web/src/api", () => ({usePolled: () => ({data: served.data, error: null, reload: () => {}})}));

const checkedAt = "2026-12-31T12:00:00.000Z";

const rendered = (fiveHour: LimitWindow | null, sevenDay: LimitWindow | null): string => {
  const account: AccountUsage = {configDir: "~/.claude", checkedAt, status: "limits", plan: null, fiveHour, sevenDay};
  served.data = [account];
  return renderToStaticMarkup(createElement(AccountLimits));
};

test("no now mark without a reset time or a reported window", () => {
  const html = rendered({percent: 20, resetsAt: null}, null);
  expect(html).not.toContain("limit-now");
  expect(html).not.toContain("Now:");
});

test("a passed reset reads as the end of the window: day 7, not 8", () => {
  const passed: LimitWindow = {percent: 90, resetsAt: "2026-12-31T11:00:00.000Z"};
  const html = rendered(passed, passed);
  expect(html).toContain("Now: 5h 0m of 5h");
  expect(html).toContain("Now: day 7 of 7");
});
