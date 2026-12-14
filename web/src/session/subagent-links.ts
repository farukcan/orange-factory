import {createContext} from "react";

/**
 * Lets an Agent tool card open the subagent its call started, in the session view around it.
 * Outside a session view (null) no card offers it.
 */

export type SubagentLinks = {agentFor: (toolUseId: string) => string | null; open: (agentId: string) => void};

export const SubagentLinksContext = createContext<SubagentLinks | null>(null);
