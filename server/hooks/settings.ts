/**
 * The panel's entries in a Claude Code settings file. Pure: given the parsed settings, says whether
 * the hooks (or a permission rule) are there and returns a copy with them added, every other setting kept.
 */

export const INBOX_COMMAND = 'sh "$CLAUDE_PROJECT_DIR/.orange-factory/hooks/panel-inbox.sh"';
export const WAIT_COMMAND = 'node "$CLAUDE_PROJECT_DIR/.orange-factory/hooks/panel-wait.mjs"';

type Hook = {type: "command"; command: string; asyncRewake?: boolean; timeout?: number};
type HookGroup = {matcher?: string; hooks: Hook[]};
export type Settings = {[key: string]: unknown; hooks?: {[event: string]: HookGroup[]}; permissions?: {[key: string]: unknown; allow?: string[]}};

const inbox: Hook = {type: "command", command: INBOX_COMMAND};
// The waiter polls for up to a day (panel-wait.mts MAX_POLLS); the timeout must not cut it short.
const wait: Hook = {type: "command", command: WAIT_COMMAND, asyncRewake: true, timeout: 86_400};

const PANEL_GROUPS: {[event: string]: HookGroup} = {
  PostToolUse: {matcher: "*", hooks: [inbox]},
  Stop: {hooks: [inbox, wait]},
};

const commandsOf = (settings: Settings, event: string): string[] =>
  (settings.hooks?.[event] ?? []).flatMap((group) => group.hooks.map((hook) => hook.command));

/** Every panel command is registered under its event. */
export const hasPanelHooks = (settings: Settings): boolean =>
  Object.entries(PANEL_GROUPS).every(([event, group]) =>
    group.hooks.every((hook) => commandsOf(settings, event).includes(hook.command)));

/** Adds each panel group to an event that lacks any of its commands; nothing is removed. */
export const withPanelHooks = (settings: Settings): Settings => {
  const missing = Object.entries(PANEL_GROUPS).filter(([event, group]) =>
    group.hooks.some((hook) => !commandsOf(settings, event).includes(hook.command)));
  const hooks = {...settings.hooks};
  for (const [event, group] of missing) {
    const kept = (hooks[event] ?? []).map((existing) =>
      ({...existing, hooks: existing.hooks.filter((hook) => !group.hooks.some((ours) => ours.command === hook.command))}))
      .filter((existing) => existing.hooks.length > 0);
    hooks[event] = [...kept, group];
  }
  return {...settings, hooks};
};

export const allowsRule = (settings: Settings, rule: string): boolean => settings.permissions?.allow?.includes(rule) === true;

/** Adds `rule` to permissions.allow (once). */
export const withAllowRule = (settings: Settings, rule: string): Settings => (allowsRule(settings, rule) ? settings
  : {...settings, permissions: {...settings.permissions, allow: [...settings.permissions?.allow ?? [], rule]}});
