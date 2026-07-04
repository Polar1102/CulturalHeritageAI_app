import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import type { Href } from "expo-router";
import type { ComponentProps } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";

type IconName = ComponentProps<typeof Ionicons>["name"];

const MASK_IMAGE = require("@/assets/images/heritage-home-mask.png");
const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");
const AVATAR_IMAGE = require("@/assets/images/avatar-maker.png");

const stats = [
  { label: "作品", value: "24" },
  { label: "识读", value: "128" },
  { label: "收藏", value: "56" },
  { label: "关注", value: "7" },
];

const menuItems: {
  description: string;
  href: Href;
  icon: IconName;
  label: string;
}[] = [
  { label: "我的作品", description: "管理与展示我的创作", icon: "albums-outline", href: "/my-works" },
  { label: "识读历史", description: "查看我的识读记录", icon: "time-outline", href: "/recognition-history" },
  { label: "我的收藏", description: "收藏的知识卡片与作品", icon: "star-outline", href: "/favorites" },
  { label: "反馈历史", description: "查看我的反馈与建议", icon: "chatbox-ellipses-outline", href: "/feedback-history" },
];

const recentItems = [
  {
    feedback: "正确",
    feedbackColor: "#68AD79",
    image: VASE_IMAGE,
    title: "清代 / 景德镇窑 / 青花 / 梅瓶 / 缠枝莲纹",
    time: "2024-05-18 16:23",
  },
  {
    feedback: "部分正确",
    feedbackColor: "#D6AA5B",
    image: MASK_IMAGE,
    title: "京剧脸谱 / 关羽 / 红净",
    time: "2024-05-17 11:04",
  },
];

export default function ProfileScreen() {
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <HeritageScreen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={VASE_IMAGE} style={styles.vaseBackdrop} />
          <Image source={MASK_IMAGE} style={styles.maskBackdrop} />
          <View style={styles.heroShade} />

          <View style={styles.header}>
            <HeritagePressable onPress={goBack} style={styles.headerButton}>
              <Ionicons color="#FFFFFF" name="chevron-back" size={27} />
            </HeritagePressable>
            <HeritagePressable style={styles.headerButton}>
              <Ionicons color="#FFFFFF" name="settings-outline" size={25} />
            </HeritagePressable>
          </View>

          <View style={styles.identityRow}>
            <View style={styles.avatarWrap}>
              <Image source={AVATAR_IMAGE} style={styles.avatar} />
              <View style={styles.avatarBadge}>
                <Ionicons color="#17130C" name="ribbon-outline" size={15} />
              </View>
            </View>
            <View style={styles.identityCopy}>
              <Text style={styles.name}>墨染戏韵</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>设计师 / 研究者</Text>
              </View>
              <Text style={styles.bio}>以传统之美，探索文化遗产的当代意义。</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          {stats.map((stat, index) => (
            <View key={stat.label} style={styles.statBlock}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              {index < stats.length - 1 ? <View style={styles.statDivider} /> : null}
            </View>
          ))}
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <HeritagePressable
              key={item.label}
              onPress={() => router.push(item.href)}
              style={styles.menuItem}
            >
              <View style={styles.menuIcon}>
                <Ionicons color={heritageColors.gold} name={item.icon} size={27} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>{item.label}</Text>
                <Text style={styles.menuDescription}>{item.description}</Text>
              </View>
              <Ionicons color="#C7C0B5" name="chevron-forward" size={20} />
              {index < menuItems.length - 1 ? <View style={styles.menuDivider} /> : null}
            </HeritagePressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>最近识读</Text>
          <HeritagePressable
            onPress={() => router.push("/recognition-history")}
            style={styles.allRecordsButton}
          >
            <Text style={styles.allRecordsText}>全部记录</Text>
            <Ionicons color="#817B72" name="chevron-forward" size={17} />
          </HeritagePressable>
        </View>

        <View style={styles.recentList}>
          {recentItems.map((item, index) => (
            <HeritagePressable
              key={item.title}
              onPress={() => router.push("/recognition-result")}
              style={styles.recentCard}
            >
              <Image
                resizeMode="cover"
                source={item.image}
                style={[styles.recentImage, index === 1 && styles.recentMaskImage]}
              />
              <View style={styles.recentCopy}>
                <Text numberOfLines={2} style={styles.recentTitle}>{item.title}</Text>
                <View style={styles.timeRow}>
                  <Ionicons color="#777169" name="time-outline" size={16} />
                  <Text style={styles.timeText}>{item.time}</Text>
                </View>
                <View style={[styles.feedbackBadge, { borderColor: item.feedbackColor }]}> 
                  <Text style={[styles.feedbackText, { color: item.feedbackColor }]}>反馈：{item.feedback}</Text>
                  <Ionicons color={item.feedbackColor} name="checkmark-circle-outline" size={17} />
                </View>
              </View>
              <Ionicons color="#C8C1B6" name="chevron-forward" size={20} />
            </HeritagePressable>
          ))}
        </View>

        <View style={styles.footer}>
          <Ionicons color="#4E4A44" name="flower-outline" size={19} />
          <Text style={styles.footerText}>让文化遗产 · 被看见 · 被理解 · 被传承</Text>
        </View>
      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  allRecordsButton: { alignItems: "center", flexDirection: "row", gap: 3, paddingVertical: 8 },
  allRecordsText: { color: "#817B72", fontSize: 12 },
  avatar: { borderRadius: 45, height: 90, width: 90 },
  avatarBadge: { alignItems: "center", backgroundColor: heritageColors.goldLight, borderColor: "#17130C", borderRadius: 16, borderWidth: 2, bottom: 1, height: 31, justifyContent: "center", position: "absolute", right: -4, width: 31 },
  avatarWrap: { borderColor: heritageColors.goldLight, borderRadius: 49, borderWidth: 1.5, padding: 3, position: "relative" },
  bio: { color: "#8C867E", fontSize: 12, lineHeight: 20, marginTop: 13 },
  content: { paddingBottom: 28 },
  feedbackBadge: { alignItems: "center", alignSelf: "flex-start", borderRadius: 12, borderWidth: 1, flexDirection: "row", gap: 5, marginTop: 10, paddingHorizontal: 8, paddingVertical: 4 },
  feedbackText: { fontSize: 10 },
  footer: { alignItems: "center", flexDirection: "row", gap: 8, justifyContent: "center", marginTop: 28 },
  footerText: { color: "#4E4A44", fontSize: 10, letterSpacing: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", left: 16, position: "absolute", right: 16, top: 12 },
  headerButton: { alignItems: "center", backgroundColor: "rgba(0,0,0,0.24)", borderRadius: 22, height: 44, justifyContent: "center", width: 44 },
  hero: { height: 350, overflow: "hidden", position: "relative" },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.24)", pointerEvents: "none" },
  identityCopy: { flex: 1 },
  identityRow: { alignItems: "center", bottom: 22, flexDirection: "row", gap: 18, left: 24, position: "absolute", right: 22 },
  maskBackdrop: { height: 300, opacity: 0.72, position: "absolute", right: -132, top: 0, transform: [{ scaleX: -1 }], width: 533 },
  menuCard: { backgroundColor: "#10100F", borderColor: "#403B34", borderRadius: 18, borderWidth: 1, marginHorizontal: 20, marginTop: 24, overflow: "hidden", paddingHorizontal: 18 },
  menuCopy: { flex: 1 },
  menuDescription: { color: "#77726B", fontSize: 11, marginTop: 5 },
  menuDivider: { backgroundColor: "#2D2A26", bottom: 0, height: 1, left: 0, position: "absolute", right: 0 },
  menuIcon: { alignItems: "center", height: 44, justifyContent: "center", width: 44 },
  menuItem: { alignItems: "center", flexDirection: "row", gap: 14, minHeight: 82, position: "relative" },
  menuTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 17, letterSpacing: 1 },
  name: { color: heritageColors.text, fontFamily: "serif", fontSize: 27, letterSpacing: 2 },
  recentCard: { alignItems: "center", backgroundColor: "#10100F", borderColor: "#39362F", borderRadius: 17, borderWidth: 1, flexDirection: "row", minHeight: 118, overflow: "hidden", paddingRight: 14 },
  recentCopy: { flex: 1, paddingHorizontal: 13, paddingVertical: 12 },
  recentImage: { height: 118, width: 128 },
  recentList: { gap: 10, marginHorizontal: 20 },
  recentMaskImage: { transform: [{ scaleX: -1 }] },
  recentTitle: { color: "#DED3C1", fontFamily: "serif", fontSize: 14, lineHeight: 21 },
  roleBadge: { alignSelf: "flex-start", borderColor: "#856738", borderRadius: 9, borderWidth: 1, marginTop: 9, paddingHorizontal: 10, paddingVertical: 5 },
  roleText: { color: heritageColors.goldLight, fontSize: 11, letterSpacing: 1 },
  sectionHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginHorizontal: 22, marginTop: 24 },
  sectionTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 18, letterSpacing: 2 },
  statBlock: { alignItems: "center", flex: 1, position: "relative" },
  statDivider: { backgroundColor: "#3A352E", height: 32, position: "absolute", right: 0, top: 5, width: 1 },
  statLabel: { color: "#817B73", fontSize: 11, marginTop: 4 },
  statsRow: { flexDirection: "row", paddingHorizontal: 22, paddingTop: 16 },
  statValue: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 22 },
  timeRow: { alignItems: "center", flexDirection: "row", gap: 5, marginTop: 7 },
  timeText: { color: "#777169", fontSize: 11 },
  vaseBackdrop: { height: 245, left: -54, opacity: 0.2, position: "absolute", top: -14, width: 180 },
});
