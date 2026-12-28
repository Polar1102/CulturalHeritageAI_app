export type ValidationResult =
  | { ok: true }
  | { message: string; ok: false };

function validateText(
  value: string,
  label: string,
  { max, min = 1 }: { max: number; min?: number },
): ValidationResult {
  const normalized = value.trim();
  if (normalized.length < min) {
    return { message: `${label}至少需要${min}个字符`, ok: false };
  }
  if (normalized.length > max) {
    return { message: `${label}不能超过${max}个字符`, ok: false };
  }
  return { ok: true };
}

export function validateWorkForm(title: string, description: string): ValidationResult {
  const titleResult = validateText(title, "作品名称", { max: 60, min: 2 });
  if (!titleResult.ok) return titleResult;
  return validateText(description, "作品介绍", { max: 1000, min: 10 });
}

export function validateKnowledgeEntryForm(
  title: string,
  category: string,
  summary: string,
): ValidationResult {
  const titleResult = validateText(title, "条目名称", { max: 80, min: 2 });
  if (!titleResult.ok) return titleResult;
  const categoryResult = validateText(category, "所属类别", { max: 20 });
  if (!categoryResult.ok) return categoryResult;
  return validateText(summary, "内容摘要", { max: 1500, min: 20 });
}
