import {PageHead} from "../components/ui";
import {FileBrowser} from "../files/FileBrowser";
import {useGuardedOpen} from "../files/useGuardedOpen";
import {useI18n} from "../i18n/context";

/** Every project file (gitignore applied), editable; every save keeps a backup of what it replaced. */
export const ProjectFiles = () => {
  const {t} = useI18n();
  const files = useGuardedOpen();
  return (
    <>
      <PageHead index="03" label={t.navFiles} title={t.filesTitle} actions={null} />
      <FileBrowser files={files} />
      {files.dialog}
    </>
  );
};
