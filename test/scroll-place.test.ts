import {expect, test} from "vitest";
import {nearBottom, personMoved, toCentre} from "../web/src/session/scroll-place";

const settled = {scrollTop: 500, scrollHeight: 1000, clientHeight: 400};

test("near the bottom is within 80px of it", () => {
  expect(nearBottom({...settled, scrollTop: 600})).toBe(true);
  expect(nearBottom({...settled, scrollTop: 521})).toBe(true);
  expect(nearBottom({...settled, scrollTop: 520})).toBe(false);
});

test("a scroll in an unchanged layout is a person's, either way", () => {
  expect(personMoved(settled, {...settled, scrollTop: 480})).toBe(true);
  expect(personMoved(settled, {...settled, scrollTop: 520})).toBe(true);
});

test("a scroll the layout or rounding made is not", () => {
  expect(personMoved(settled, {...settled, scrollTop: 501})).toBe(false);
  expect(personMoved(settled, {...settled, scrollTop: 560, scrollHeight: 1060})).toBe(false);
  expect(personMoved(settled, {...settled, scrollTop: 450, clientHeight: 550})).toBe(false);
});

test("a row is centred in the area", () => {
  expect(toCentre({top: 300, height: 100}, {top: 100, height: 400})).toBe(50);
  expect(toCentre({top: 100, height: 100}, {top: 100, height: 400})).toBe(-150);
});
