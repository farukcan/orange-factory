import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {describe, expect, it, vi} from "vitest";
import {ClassNav} from "../web/src/cards/ClassNav";
import {NewCardDialog} from "../web/src/cards/NewCardDialog";
import {FlowPage} from "../web/src/flow/FlowPage";
import {I18nProvider} from "../web/src/i18n/context";
import {CardClassPage} from "../web/src/pages/CardClassPage";

/** A class title and folder are the project's words: uppercased or lowercased by CSS on a Turkish panel they read "STORİES" (JOB-184). */

// The router reads the hash when it is imported.
vi.hoisted(() => vi.stubGlobal("window", {location: {hash: ""}, addEventListener: () => undefined}));
vi.mock("../web/src/cards/CardsContext", () => ({useCards: () => ({error: null, index: {cards: [], classes: [{
  path: "docs/ideas", error: "bad schema", schema: null, settings: null,
}, {
  path: "docs/stories", error: null, schema: {properties: {status: {type: "string", enum: ["todo"]}}},
  settings: {title: "Stories", prefix: "STORY", icon: null, role: null, badge: null, views: ["table"], defaultView: "table",
    kanban: null, timeline: null, work: null},
}]}})}));
vi.mock("../web/src/flow/FlowEditor", () => ({FlowEditor: () => null}));
vi.mock("../shared/flow", () => ({flowOf: () => ({})}));

const render = (node: ReturnType<typeof createElement>): string => {
  vi.stubGlobal("localStorage", {getItem: () => "tr"});
  const html = renderToStaticMarkup(createElement(I18nProvider, {children: node}));
  vi.unstubAllGlobals();
  return html;
};

const written = (text: string): string => `<span class="as-written">${text}</span>`;

describe("class names on the Turkish panel", () => {
  it("are written as they are in the sidebar", () => {
    expect(render(createElement(ClassNav, {route: {page: "overview"}}))).toContain(written("Stories"));
  });

  it("are written as they are in the flow tabs", () => {
    expect(render(createElement(FlowPage, {classPath: null}))).toContain(written("Stories"));
  });

  it("are written as they are on the class page, with the folder", () => {
    const html = render(createElement(CardClassPage, {classPath: "docs/stories", view: null, creating: false}));
    expect(html).toContain(written("Stories"));
    expect(html.replaceAll("<!-- -->", "")).toContain(written("STORY / docs/stories"));
  });

  it("are written as they are in the new card dialog", () => {
    const settings = {title: "Stories", prefix: "STORY", relations: {}} as never;
    const cls = {path: "docs/stories", error: null, schema: {}, settings} as never;
    const html = render(createElement(NewCardDialog, {cls, settings, schema: {properties: {}} as never, onClose: () => undefined}));
    expect(html).toContain('<p class="dialog-head as-written">');
  });

  it("are written as they are when the class is broken", () => {
    expect(render(createElement(CardClassPage, {classPath: "docs/ideas", view: null, creating: false}))).toContain(written("docs/ideas"));
  });
});
