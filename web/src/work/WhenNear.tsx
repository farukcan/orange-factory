import {useEffect, useRef, useState, type ReactNode} from "react";

/** Draws its children once they come near the screen: hundreds of diffs opened at once would stall the page. `height`: the room they will take, in px. */
export const WhenNear = ({height, children}: {height: number; children: ReactNode}) => {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (box.current === null) {
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setNear(true);
        observer.disconnect();
      }
    }, {rootMargin: "800px"});
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={box} style={near ? undefined : {minHeight: height}}>{near && children}</div>;
};
