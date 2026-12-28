import assert from "node:assert/strict";
import test from "node:test";

import {
  fromBackendCategory,
  fromBackendRole,
  toBackendCategory,
  toBackendRole,
} from "../api/category-mapping.ts";

test("前端品类可转换为后端品类", () => {
  assert.equal(toBackendCategory("ceramic"), "porcelain");
  assert.equal(toBackendCategory("embroidery"), "embroidery");
  assert.equal(toBackendCategory("face"), "facepaint");
});

test("后端品类可转换回前端品类", () => {
  assert.equal(fromBackendCategory("porcelain"), "ceramic");
  assert.equal(fromBackendCategory("facepaint"), "face");
});

test("未知后端品类不会被静默接受", () => {
  assert.throws(() => fromBackendCategory("unknown"), /不支持的品类/);
});

test("后端角色按前端权限范围降级显示", () => {
  assert.equal(fromBackendRole("admin"), "expert");
  assert.equal(fromBackendRole("researcher"), "designer");
  assert.equal(toBackendRole("visitor"), "visitor");
});
