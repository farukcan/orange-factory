import {expect, test, vi} from "vitest";

vi.mock("../web/src/files/monaco-setup", () => ({monaco: {}})); // Monaco needs a browser

const {outBy} = await import("../web/src/files/page-scroll");
const area = {top: 50, bottom: 800};

test("a line in view, up to its edges, asks for no scrolling", () => {
  expect(outBy({top: 50, bottom: 70}, area)).toBe(0);
  expect(outBy({top: 780, bottom: 800}, area)).toBe(0);
});

test("a line out of view asks for just enough", () => {
  expect(outBy({top: 30, bottom: 50}, area)).toBe(-20);
  expect(outBy({top: 800, bottom: 820}, area)).toBe(20);
});
