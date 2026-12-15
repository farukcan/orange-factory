import {kindByName} from "../../../../shared/files";
import {useI18n} from "../../i18n/context";
import {imageSrc} from "./links";
import {ZoomImage} from "./ZoomImage";

/**
 * An image, video or sound from a markdown file (`![](…)`) or a card field: a project file, resolved against
 * `fromPath` ("" for the project root), or an http(s) URL. Video and sound by extension, else an image as markdown
 * means; one pointing above the project or to another scheme says so instead.
 */

type Props = {fromPath: string; src: string; alt: string};

export const MediaView = ({fromPath, src, alt}: Props) => {
  const {t} = useI18n();
  const url = imageSrc(fromPath, src);
  if (url === null) {
    return <span className="md-image-off">{t.mediaOff(alt === "" ? src : alt)}</span>;
  }
  switch (kindByName(src.split(/[?#]/)[0])) {
    case "video":
      return <video className="media" src={url} controls preload="metadata" aria-label={alt === "" ? src : alt} />;
    case "audio":
      return <audio className="media-audio" src={url} controls preload="metadata" aria-label={alt === "" ? src : alt} />;
    default:
      return <ZoomImage url={url} alt={alt} name={src.split(/[?#]/)[0].split("/").pop() ?? src} />;
  }
};

/** A card field's media (project paths from the root, or URLs), each captioned with a link to open it whole. */
export const MediaGallery = ({sources}: {sources: string[]}) => (
  <span className="media-gallery">
    {sources.map((src, index) => (
      <figure key={`${index}:${src}`}>
        <MediaView fromPath="" src={src} alt="" />
        <figcaption><a href={imageSrc("", src) ?? undefined} target="_blank" rel="noreferrer">{src.split(/[?#]/)[0].split("/").pop()}</a></figcaption>
      </figure>
    ))}
  </span>
);
