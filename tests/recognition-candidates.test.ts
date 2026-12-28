import assert from "node:assert/strict";
import test from "node:test";
import { inferRecognitionCategory, parseRecognitionCandidates, parseRecognitionPrediction } from "../api/recognition-candidates.ts";

test("uses the returned category and normalizes valid candidate scores", () => {
  const [first, second] = parseRecognitionCandidates([
    { path: "刺绣 / 苏绣", confidence: 0.95 },
    { path: "porcelain/青花", confidence: 84 },
    { path: "脸谱", confidence: -1 },
  ]);
  assert.deepEqual(first, { parts: ["刺绣", "苏绣"], confidence: 95 });
  assert.equal(inferRecognitionCategory(first.parts[0]), "embroidery");
  assert.equal(second.confidence, 84);
  assert.throws(() => inferRecognitionCategory("未知类别"), /暂不支持/);
});

test("distinguishes no match, model failure and malformed results", () => {
  assert.throws(() => parseRecognitionCandidates([]), /未返回/);
  assert.throws(() => parseRecognitionCandidates([{ path: "AI服务不可用", confidence: 0 }]), /暂不可用/);
  assert.throws(() => parseRecognitionCandidates([{ path: "瓷器", confidence: "95" }]), /格式/);
});
test("reads the delivered category, full attribute path and score for all three classes", () => {
  for (const [category, expected, path, confidence, score] of [
    ["瓷器", "ceramic", "未知/未知/青花/盘/花卉纹", 0.86, 86],
    ["刺绣", "embroidery", "未知/未知/花卉/瓶花", 0.72, 72],
    ["脸谱", "face", "整脸/红色/关羽", 0.92, 92],
  ] as const) {
    assert.deepEqual(parseRecognitionPrediction({ category, results: [{ path, confidence }] }), {
      category: expected,
      candidates: [{ parts: path.split("/"), confidence: score }],
    });
  }
});

test("opens older history and distinguishes no match from service errors", () => {
  assert.deepEqual(parseRecognitionPrediction({ results: [{ path: "脸谱/整脸/红色/关羽", confidence: 0.92 }] }), {
    category: "face",
    candidates: [{ parts: ["整脸", "红色", "关羽"], confidence: 92 }],
  });
  assert.throws(() => parseRecognitionPrediction({ category: "未知", results: [] }), /未识读到/);
  assert.throws(() => parseRecognitionPrediction({ status: "degraded", results: [] }), /暂不可用/);
});
