import type {AgentSkill} from "../../../shared/agent-skills";
import {usePolled} from "../api";
import {Chip, Empty, ErrorLine, Loading, PageHead} from "../components/ui";
import {useI18n} from "../i18n/context";
import {agentSkillHref} from "../router";
import {NewAgentSkillButton} from "./NewAgentSkill";
import {TemplateUpdates} from "./TemplateUpdates";

/**
 * 04 Agent & Skill (docs/spec.md §6): the project's agents and skills, then each account's user-level ones
 * (a folder linked between accounts once, with every account that sees it). A row opens its editor.
 */

const Table = ({items}: {items: AgentSkill[]}) => {
  const {t} = useI18n();
  return items.length === 0 ? <Empty text={t.noAgentSkills} /> : (
    <div className="table-scroll">
      <table className="table">
        <thead><tr><th>{t.colName}</th><th>{t.colDescription}</th><th>{t.colScope}</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.path}>
              <td><a className="mono-id" href={agentSkillHref(item.path)}>{item.name}</a></td>
              <td className="agent-description" title={item.description}>{item.description}</td>
              <td>
                <Chip tone="neutral">{item.scope === "project" ? t.scopeProject : t.scopeUser}</Chip>
                {item.accounts.length > 0 && <span className="muted"> {item.accounts.join(", ")}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const AgentSkillsPage = ({creating}: {creating: boolean}) => {
  const {t} = useI18n();
  const list = usePolled<AgentSkill[]>("/api/agent-skills", 0);
  const of = (kind: AgentSkill["kind"]): AgentSkill[] => (list.data ?? []).filter((item) => item.kind === kind);
  return (
    <>
      <PageHead index="04" label={<span lang="en">{t.navAgentSkills}</span>} title={t.agentSkillsTitle}
        actions={<><a className="btn" href="#/init">{t.initTitle}</a><NewAgentSkillButton creating={creating} /></>} />
      <TemplateUpdates />
      <ErrorLine error={list.error} />
      {list.data === null ? <Loading /> : (
        <>
          <section className="panel-section"><p className="label">{t.agentsHeading}</p><Table items={of("agent")} /></section>
          <section className="panel-section"><p className="label">{t.skillsHeading}</p><Table items={of("skill")} /></section>
        </>
      )}
    </>
  );
};
