import {createContext, useContext} from "react";
import type {Picture} from "../../lightbox/ImageViewer";
import {ZoomButton} from "../../lightbox/ZoomButton";

/** An image that opens in the viewer on click. Inside a markdown link it stays a plain image, so the link keeps the click. */

export const InsideLink = createContext(false);

type Props = {pictures: Picture[]; index: number};

export const ZoomImage = ({pictures, index}: Props) => {
  const inLink = useContext(InsideLink);
  const {url, alt} = pictures[index];
  const image = <img className="media" src={url} alt={alt} />;
  return inLink ? image : <ZoomButton pictures={pictures} index={index}>{image}</ZoomButton>;
};
