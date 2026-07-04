import type { ImageSourcePropType } from "react-native";

export type PlazaCategory = "all" | "ceramic" | "embroidery" | "face" | "popular";

export type PlazaWork = {
  author: string;
  avatar: ImageSourcePropType;
  category: Exclude<PlazaCategory, "all" | "popular">;
  categoryLabel: string;
  date: string;
  description: string;
  id: string;
  image: ImageSourcePropType;
  level: string;
  path: string[];
  saves: number;
  tags: string[];
  title: string;
};

export const PLAZA_CATEGORIES: { id: PlazaCategory; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "ceramic", label: "瓷器" },
  { id: "embroidery", label: "刺绣" },
  { id: "face", label: "脸谱" },
  { id: "popular", label: "热门" },
];

export const PLAZA_WORKS: PlazaWork[] = [
  {
    id: "guan-yu-mask",
    title: "关羽脸谱特写",
    category: "face",
    categoryLabel: "脸谱",
    author: "墨染戏韵",
    avatar: require("@/assets/images/avatar-artist.png"),
    image: require("@/assets/images/heritage-home-mask.png"),
    saves: 1200,
    level: "Lv.6",
    path: ["清代", "京剧脸谱", "武生", "关羽", "红净", "忠义象征"],
    date: "2024-05-18 16:23",
    description: "以关羽为原型的京剧脸谱，红色象征忠勇正义，线条刚劲有力，彰显武生气概与传统美学。",
    tags: ["忠义文化", "武生脸谱", "传统美学"],
  },
  {
    id: "blue-white-vase",
    title: "青花缠枝莲纹梅瓶",
    category: "ceramic",
    categoryLabel: "瓷器",
    author: "景窑之光",
    avatar: require("@/assets/images/avatar-maker.png"),
    image: require("@/assets/images/recognition-demo-vase.png"),
    saves: 856,
    level: "Lv.5",
    path: ["清代", "景德镇窑", "青花", "梅瓶", "缠枝莲纹"],
    date: "2024-05-16 09:48",
    description: "青花发色沉稳，缠枝莲纹层次清晰，器型端庄，体现景德镇成熟的制瓷与绘饰技艺。",
    tags: ["青花瓷", "缠枝莲纹", "景德镇"],
  },
  {
    id: "suzhou-embroidery-bird",
    title: "苏绣花鸟图屏风（局部）",
    category: "embroidery",
    categoryLabel: "刺绣",
    author: "绣境流年",
    avatar: require("@/assets/images/avatar-designer.png"),
    image: require("@/assets/images/plaza-suzhou-embroidery.png"),
    saves: 672,
    level: "Lv.4",
    path: ["近现代", "苏绣", "花鸟题材", "平针", "屏风局部"],
    date: "2024-05-12 18:35",
    description: "以细密丝线描绘花鸟姿态，针法平齐细腻，设色沉静雅致，兼具绘画层次与织绣质感。",
    tags: ["苏绣", "花鸟图", "传统工艺"],
  },
];

export function getPlazaWork(id?: string) {
  return PLAZA_WORKS.find((work) => work.id === id) ?? PLAZA_WORKS[0];
}
