import { readFile } from "node:fs/promises";
import { basename, dirname, extname, resolve } from "node:path";
import { inferRecognitionCategory, parseRecognitionPrediction } from "../api/recognition-candidates.ts";

type Sample = { file: string; expectedCategory: string; expectedPath?: string[] };
const imageTypes: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
};

async function main() {
  const manifest = process.argv[2];
  const { HERITAGE_API_URL, HERITAGE_TEST_USER, HERITAGE_TEST_PASSWORD } = process.env;
  if (!manifest || !HERITAGE_API_URL || !HERITAGE_TEST_USER || !HERITAGE_TEST_PASSWORD) {
    throw new Error("请提供样图清单路径，并设置 HERITAGE_API_URL、HERITAGE_TEST_USER、HERITAGE_TEST_PASSWORD。");
  }

  const base = HERITAGE_API_URL.replace(/\/+$/, "");
  const samples = JSON.parse(await readFile(manifest, "utf8")) as Sample[];
  if (!Array.isArray(samples) || !samples.length) throw new Error("样图清单必须是非空数组。");

  async function request(path: string, init: RequestInit = {}, timeout = 30_000) {
    const response = await fetch(base + path, {
      ...init, redirect: "error", signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) throw new Error(`${path.split("?")[0]} 返回 HTTP ${response.status}`);
    return response.json();
  }

  const login = await request("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: HERITAGE_TEST_USER, password: HERITAGE_TEST_PASSWORD }),
  });
  if (typeof login.token !== "string" || !login.token) throw new Error("登录未返回令牌。");
  const headers = { Authorization: `Bearer ${login.token}` };
  let passed = 0;

  for (const sample of samples) {
    try {
      const expected = inferRecognitionCategory(sample.expectedCategory.trim());
      const file = resolve(dirname(manifest), sample.file);
      const mime = imageTypes[extname(file).toLowerCase()];
      if (!mime) throw new Error("样图格式须为 JPG、PNG 或 WebP。");
      const bytes = await readFile(file);
      if (!bytes.length || bytes.length > 8 * 1024 * 1024) throw new Error("样图必须非空且不超过 8 MB。");
      const form = new FormData();
      form.append("file", new Blob([new Uint8Array(bytes)], { type: mime }), basename(file));
      const upload = await request("/upload", { method: "POST", headers, body: form });
      if (typeof upload.url !== "string" || !upload.url.startsWith("/uploads/")) {
        throw new Error("上传接口未返回有效的图片路径。");
      }

      const params = new URLSearchParams({ imageUrl: upload.url });
      const result = await request(`/recognition/upload?${params}`, { method: "POST", headers }, 100_000);
      const { category: actual, candidates: [candidate] } = parseRecognitionPrediction(result);
      const actualPath = candidate.parts;
      const expectedPath = sample.expectedPath;
      if (actual !== expected || (expectedPath &&
          (expectedPath.length !== actualPath.length || expectedPath.some((part, i) => part !== actualPath[i])))) {
        throw new Error(`预期 ${[expected, ...(expectedPath ?? [])].join(" / ")}，实际 ${candidate.parts.join(" / ")}。`);
      }
      if (typeof result.taskId !== "number" && typeof result.taskId !== "string") {
        throw new Error("识读接口未返回任务编号。");
      }
      passed += 1;
      console.log(`通过 ${sample.file} → ${actual} / ${candidate.parts.join(" / ")}（参考分 ${candidate.confidence}/100）`);
    } catch (reason) {
      console.error(`失败 ${sample?.file ?? "未知文件"} → ${reason instanceof Error ? reason.message : "联调失败"}`);
    }
  }
  console.log(`样图通过 ${passed}/${samples.length}`);
  if (passed !== samples.length) process.exitCode = 1;
}

main().catch((reason) => {
  console.error(reason instanceof Error ? reason.message : "联调失败");
  process.exitCode = 1;
});
