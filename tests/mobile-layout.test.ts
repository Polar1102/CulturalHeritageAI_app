import assert from "node:assert/strict";
import test from "node:test";
import { getAppFrameWidth } from "../utils/layout.ts";

test("portrait layouts use the full available phone width", () => {
  assert.equal(getAppFrameWidth(320, 568, true), 320);
  assert.equal(getAppFrameWidth(390, 664, true), 390);
  assert.equal(getAppFrameWidth(430, 932, true), 430);
});

test("wide desktop and landscape layouts retain the portrait frame", () => {
  assert.equal(getAppFrameWidth(1440, 900, true), 900 * (9 / 19.5));
  assert.equal(getAppFrameWidth(568, 320, true), 320 * (9 / 19.5));
});
