import {describe, expect, it} from "vitest";
import {hasPanelHooks, INBOX_COMMAND, WAIT_COMMAND, withPanelHooks, type Settings} from "../server/hooks/settings";

describe("panel hooks in settings", () => {
  const mine: Settings = {permissions: {allow: ["Bash(ls)"]}, hooks: {Stop: [{hooks: [{type: "command", command: "echo hi"}]}]}};

  it("adds the panel groups and keeps every other setting and hook", () => {
    const merged = withPanelHooks(mine);
    expect(hasPanelHooks(mine)).toBe(false);
    expect(hasPanelHooks(merged)).toBe(true);
    expect(merged.permissions).toEqual({allow: ["Bash(ls)"]});
    expect(merged.hooks?.Stop.map((group) => group.hooks.map((hook) => hook.command))).toEqual([["echo hi"], [INBOX_COMMAND, WAIT_COMMAND]]);
    expect(withPanelHooks(merged)).toEqual(merged);
  });

  it("replaces a half-registered panel group instead of doubling its command", () => {
    const half: Settings = {hooks: {Stop: [{hooks: [{type: "command", command: INBOX_COMMAND}, {type: "command", command: "echo hi"}]}]}};
    expect(withPanelHooks(half).hooks?.Stop.map((group) => group.hooks.map((hook) => hook.command))).toEqual([["echo hi"], [INBOX_COMMAND, WAIT_COMMAND]]);
  });
});
