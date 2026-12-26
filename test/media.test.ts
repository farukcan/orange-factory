import {describe, expect, it} from "vitest";
import {kindByName} from "../shared/files";
import {imageSrc} from "../web/src/files/preview/links";

describe("kindByName", () => {
  it("reads the extension of the last segment, as path.extname does", () => {
    expect(kindByName("assets/hero.PNG")).toBe("image");
    expect(kindByName("https://cdn.example.com/clips/run.webm")).toBe("video");
    expect(kindByName("sfx/jump.ogg")).toBe("audio");
    expect(kindByName("docs.v2/README")).toBe("text");
    expect(kindByName(".env")).toBe("text");
    expect(kindByName("model.pt")).toBe("binary");
  });
});

describe("imageSrc", () => {
  it("serves project media through /files and passes only http(s) URLs", () => {
    expect(imageSrc("", "assets/run 1.mp4")).toBe("/files/assets/run%201.mp4");
    expect(imageSrc("docs/hd/HD-001.md", "/assets/a.png")).toBe("/files/assets/a.png");
    expect(imageSrc("docs/hd/HD-001.md", "../../../x.png")).toBeNull();
    expect(imageSrc("", "https://cdn.example.com/a.png")).toBe("https://cdn.example.com/a.png");
    expect(imageSrc("", "javascript:alert(1)")).toBeNull();
    expect(imageSrc("", "data:image/png;base64,AAAA")).toBe("data:image/png;base64,AAAA");
    expect(imageSrc("", "data:image/svg+xml;base64,AAAA")).toBeNull();
    expect(imageSrc("", "data:text/html;base64,AAAA")).toBeNull();
  });
});
