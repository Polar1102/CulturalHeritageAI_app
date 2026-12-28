import assert from "node:assert/strict";
import test from "node:test";

import {
  validateKnowledgeEntryForm,
  validateWorkForm,
} from "../utils/form-validation.ts";

test("作品表单接受合理内容", () => {
  assert.deepEqual(
    validateWorkForm("青花龙纹梅瓶", "作品采用青花云龙纹，表现传统器物中的祥瑞寓意。"),
    { ok: true },
  );
});

test("作品名称过短时给出错误", () => {
  const result = validateWorkForm("青", "作品介绍内容已经达到最低长度要求。 ");
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.message, /作品名称/);
});

test("作品介绍过短时给出错误", () => {
  const result = validateWorkForm("青花瓷", "太短");
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.message, /作品介绍/);
});

test("知识条目要求完整且足够具体", () => {
  assert.deepEqual(
    validateKnowledgeEntryForm(
      "关羽脸谱解析",
      "脸谱",
      "关羽脸谱以红色为主色，常用于表达忠勇、正直和重义守信的文化形象。",
    ),
    { ok: true },
  );
});

test("知识摘要过短时拒绝保存", () => {
  const result = validateKnowledgeEntryForm("关羽脸谱", "脸谱", "内容不足");
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.message, /内容摘要/);
});
