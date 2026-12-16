import {PageHead} from "../components/ui";
import {FileViewer} from "../files/FileViewer";
import {useGuardedOpen} from "../files/useGuardedOpen";
import {useI18n} from "../i18n/context";
import {FrontmatterEditor} from "./FrontmatterEditor";
import {AGENT_SCHEMA, SKILL_SCHEMA} from "./schemas";
import {SkillFiles} from "./SkillFiles";

/**
 * One agent or skill (docs/spec.md §6), project or user level. An agent is one file; a skill is a folder:
 * its files beside the open one, SKILL.md as a form, the others in the editor.
 */

const SKILL_FILE = /^(.*\/skills\/[^/]+)\/SKILL\.md$/;

const SkillEditor = ({folder}: {folder: string}) => {
  const files = useGuardedOpen();
  const skillFile = `${folder}/SKILL.md`;
  const shown = files.selected ?? skillFile; // nothing picked yet: SKILL.md
  return (
    <div className="skill-editor">
      <SkillFiles folder={folder} shown={shown} files={files} />
      {shown === skillFile ? <FrontmatterEditor key={skillFile} path={skillFile} schema={SKILL_SCHEMA} onDirtyChange={files.onDirtyChange} />
        : <FileViewer key={shown} path={shown} reveal={null} onDirtyChange={files.onDirtyChange} onOpen={files.open} />}
      {files.dialog}
    </div>
  );
};

export const AgentSkillPage = ({path}: {path: string}) => {
  const {t} = useI18n();
  const skill = SKILL_FILE.exec(path);
  return (
    <>
      <PageHead index="04" label={<span lang="en">{t.navAgentSkills}</span>} title={(skill?.[1] ?? path).split("/").pop()?.replace(/\.md$/, "") ?? path}
        actions={<a className="btn" href="#/agents">{t.allAgentSkills}</a>} />
      {skill === null ? <FrontmatterEditor path={path} schema={AGENT_SCHEMA} onDirtyChange={() => undefined /* the route's leave guard covers it */} />
        : <SkillEditor folder={skill[1]} />}
    </>
  );
};
