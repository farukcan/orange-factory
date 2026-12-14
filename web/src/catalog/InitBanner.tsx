import type {InitOptions} from "../../../shared/catalog";
import {usePolled} from "../api";
import {useI18n} from "../i18n/context";

/** Overview: "Set up the project" while .orange-factory/config.yaml has no setup. The panel works without it. */
export const InitBanner = () => {
  const {t} = useI18n();
  const options = usePolled<InitOptions>("/api/init", 0);
  if (options.data === null || options.data.project !== null) {
    return null;
  }
  return (
    <section className="panel-section init-banner">
      <p className="label">{t.initTitle}</p>
      <p>{t.initBannerBody}</p>
      <a className="btn btn-primary" href="#/init">{t.initTitle}</a>
    </section>
  );
};
