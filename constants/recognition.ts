import type { RecognitionCategory } from "@/types";

export type { RecognitionCategory } from "@/types";

export const RECOGNITION_CATEGORIES: { id: RecognitionCategory; label: string }[] = [
  { id: "auto", label: "自动" },
  { id: "ceramic", label: "瓷器" },
  { id: "embroidery", label: "刺绣" },
  { id: "face", label: "脸谱" },
];

export const ANALYSIS_STEPS: Record<
  RecognitionCategory,
  { detail: string; title: string }[]
> = {
  auto: [
    { title: "图像特征提取", detail: "正在分析器物的视觉特征" },
    { title: "细粒度路径匹配", detail: "匹配文化类别与知识路径" },
    { title: "知识卡片生成", detail: "组织识读结果与关联线索" },
  ],
  ceramic: [
    { title: "朝代", detail: "比对器物年代特征" },
    { title: "窑口", detail: "匹配烧造地域与工艺" },
    { title: "釉色", detail: "分析釉面色泽与质感" },
    { title: "器型", detail: "识别器物轮廓与用途" },
    { title: "纹样", detail: "提取装饰主题与构图" },
  ],
  embroidery: [
    { title: "绣种", detail: "匹配地域绣种特征" },
    { title: "针法", detail: "分析针脚与技法组合" },
    { title: "题材", detail: "识别纹样主题与寓意" },
    { title: "构图", detail: "分析画面组织方式" },
  ],
  face: [
    { title: "谱式", detail: "匹配脸谱构图谱式" },
    { title: "主色", detail: "分析主色与性格象征" },
    { title: "人物角色", detail: "关联戏曲人物与行当" },
  ],
};

export const RECOGNITION_DEMO_RESULT = {
  confidence: 86,
  primary: ["清代", "景德镇窑", "青花", "梅瓶", "缠枝莲纹"],
  alternatives: [
    { confidence: 67, label: "清代 / 景德镇窑 / 青花 / 梅瓶 / 缠枝宝相花纹" },
    { confidence: 42, label: "清代 / 景德镇窑 / 青花 / 玉壶春瓶 / 缠枝莲纹" },
  ],
  summaries: [
    { title: "文化寓意", detail: "缠枝莲纹象征纯洁、吉祥与生生不息，常见于宫廷与文人器物。" },
    { title: "工艺线索", detail: "青花发色鲜艳沉稳、釉面莹润，体现景德镇高超制瓷工艺。" },
    { title: "跨品类关联", detail: "相似纹样亦见于织绣与漆器装饰，反映传统纹样的广泛应用。" },
  ],
};

export function normalizeRecognitionCategory(value?: string): RecognitionCategory {
  return RECOGNITION_CATEGORIES.some((item) => item.id === value)
    ? (value as RecognitionCategory)
    : "auto";
}
