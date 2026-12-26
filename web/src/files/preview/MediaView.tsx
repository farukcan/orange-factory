import {kindByName} from "../../../../shared/files";
import {useI18n} from "../../i18n/context";
import type {Picture} from "../../lightbox/ImageViewer";
import {DATA_IMAGE, imageSrc} from "./links";
import {ZoomImage} from "./ZoomImage";
import "../../styles/preview.css"; // a decision form shows a gallery where no preview has loaded it

/**
 * An image, video or sound from a markdown file (`![](…)`) or a card field: a project file, resolved against
 * `fromPath` ("" for the project root), or an http(s) URL. Video and sound by extension, else an image as markdown
 * means; one pointing above the project or to another scheme says so instead.
 */

type Props = {fromPath: string; src: string; alt: string};

const withoutQuery = (src: string): string => src.split(/[?#]/)[0];

const nameOf = (src: string): string => withoutQuery(src).split("/").pop() ?? src;

export const MediaView = ({fromPath, src, alt}: Props) => {
  const {t} = useI18n();
  const url = imageSrc(fromPath, src);
  if (url === null) {
    return <span className="md-image-off">{t.mediaOff(alt === "" ? src : alt)}</span>;
  }
  switch (kindByName(withoutQuery(src))) {
    case "video":
      return <video className="media" src={url} controls preload="metadata" aria-label={alt === "" ? src : alt} />;
    case "audio":
      return <audio className="media-audio" src={url} controls preload="metadata" aria-label={alt === "" ? src : alt} />;
    default:
      return <ZoomImage pictures={[{url, alt, name: DATA_IMAGE.test(src) ? alt : nameOf(src)}]} index={0} />;
  }
};

/** A gallery entry as a picture of the viewer; null for video, sound and what cannot be shown. */
const pictureOf = (src: string): Picture | null => {
  const url = imageSrc("", src);
  const kind = kindByName(withoutQuery(src));
  return url === null || kind === "video" || kind === "audio" ? null : {url, alt: "", name: nameOf(src)};
};

/**
 * A card field's media (project paths from the root, or URLs), each captioned with its name. The viewer goes through
 * its pictures; the caption of anything else is a link that opens it whole.
 */
export const MediaGallery = ({sources}: {sources: string[]}) => {
  const entries = sources.map(pictureOf);
  const pictures = entries.filter((entry) => entry !== null);
  return (
    <span className="media-gallery">
      {sources.map((src, index) => {
        const picture = entries[index];
        return (
          <figure key={`${index}:${src}`}>
            {picture === null ? <MediaView fromPath="" src={src} alt="" /> : <ZoomImage pictures={pictures} index={pictures.indexOf(picture)} />}
            <figcaption>{picture === null ? <a href={imageSrc("", src) ?? undefined} target="_blank" rel="noreferrer">{nameOf(src)}</a> : picture.name}</figcaption>
          </figure>
        );
      })}
    </span>
  );
};
