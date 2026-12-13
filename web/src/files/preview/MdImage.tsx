import {useI18n} from "../../i18n/context";
import {imageSrc} from "./links";

type Props = {path: string; src: string | undefined; alt: string | undefined};

/** A markdown image: remote or a project file; one pointing above the project says so instead. */
export const MdImage = ({path, src, alt}: Props) => {
  const {t} = useI18n();
  const url = src === undefined ? null : imageSrc(path, src);
  return url === null ? <span className="md-image-off">{t.imageOutside(alt ?? src ?? "")}</span> : <img src={url} alt={alt ?? ""} />;
};
