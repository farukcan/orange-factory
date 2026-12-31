import type {CardClass} from "../../../shared/cards";
import {flowOf, type Flow} from "../../../shared/flow";
import {useCards} from "../cards/CardsContext";
import {Empty, ErrorLine, Help, Loading, PageHead, Tabs} from "../components/ui";
import {useI18n} from "../i18n/context";
import {flowHref, navigate} from "../router";
import {FlowEditor} from "./FlowEditor";

/**
 * The project's flow (SPEC-004), one card class at a time: its stages, the agent of each and the moves between them.
 * A class is a route of its own, so switching classes with unsaved edits asks first.
 */

type ClassFlow = {cls: CardClass; flow: Flow};

export const FlowPage = ({classPath}: {classPath: string | null}) => {
  const {t} = useI18n();
  const {index, error} = useCards();
  if (index === null) {
    return error === null ? <Loading /> : <ErrorLine error={error} />;
  }
  const flows = index.classes.flatMap((cls): ClassFlow[] => {
    const flow = flowOf(cls);
    return flow === null ? [] : [{cls, flow}];
  });
  const active = flows.find((item) => item.cls.path === (classPath ?? flows[0]?.cls.path));
  return (
    <>
      <PageHead label={null} title={t.navFlow} actions={<Help label={t.flowHelp} text={t.flowIntro} />} />
      {flows.length === 0 ? <Empty text={t.flowNone} /> : (
        <>
          <Tabs tabs={flows.map(({cls}) => ({id: cls.path, label: <span className="as-written">{cls.settings?.title ?? cls.path}</span>}))} active={active?.cls.path ?? ""}
            onChange={(path) => navigate(flowHref(path))} />
          {active === undefined ? <Empty text={t.pageMissing(classPath ?? "")} />
            : <FlowEditor key={active.cls.path} classPath={active.cls.path} latest={active.flow} cards={index.cards} />}
        </>
      )}
    </>
  );
};
