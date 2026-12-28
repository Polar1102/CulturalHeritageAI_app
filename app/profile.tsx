import Ionicons from "@expo/vector-icons/Ionicons";
import { Redirect, useRouter } from "expo-router";
import type { Href } from "expo-router";
import type { ComponentProps } from "react";
import { useCallback } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth, type UserRole } from "@/components/auth-context";
import { useFavorites } from "@/components/favorites-context";
import { useFeedbackHistory } from "@/components/feedback-context";
import {
  HeritagePressable,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type PersonalWork, type RecognitionHistoryItem } from "@/services/data";

type IconName = ComponentProps<typeof Ionicons>["name"];

const MASK_IMAGE = require("@/assets/images/heritage-home-mask.png");
const VASE_IMAGE = require("@/assets/images/recognition-demo-vase.png");
const EMBROIDERY_IMAGE = require("@/assets/images/plaza-suzhou-embroidery.png");

const roleLabels: Record<UserRole, string> = {
  designer: "设计师 / 研究者",
  expert: "文化专家",
  visitor: "游客",
};

const roleIntros: Record<UserRole, string> = {
  designer: "专注传统文化视觉研究与当代创作。",
  expert: "专注中国传统文化研究与知识整理，致力于文化遗产的传承与传播。",
  visitor: "浏览、识读与收藏文化遗产线索。",
};

const FUNCTION_ITEMS: {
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

const EXPERT_ITEMS: {
  description: string;
  icon: IconName;
  label: string;
  mode: string;
}[] = [
  { label: "新增知识条目", description: "补充纹样寓意、工艺技法、文化概念", icon: "add-circle-outline", mode: "create" },
  { label: "修改已有条目", description: "修订知识卡片中的描述与关联", icon: "create-outline", mode: "edit" },
  { label: "审核状态", description: "查看已提交条目的审核进度", icon: "time-outline", mode: "review" },
];

export default function ProfileScreen() {
  const router = useRouter();
  const auth = useAuth();
  const { favoriteIds } = useFavorites();
  const { records } = useFeedbackHistory();
  const loadWorks = useCallback(() => heritageData.getMyWorks(), []);
  const loadHistory = useCallback(() => heritageData.getRecognitionHistory(), []);
  const { data: works } = useDataQuery(loadWorks, [] as PersonalWork[]);
  const { data: recognitionHistory } = useDataQuery(loadHistory, [] as RecognitionHistoryItem[]);

  if (auth.isReady && !auth.isAuthenticated) {
    return <Redirect href="/login" />;
  }

  const roleLabel = roleLabels[auth.role];
  const profileName = auth.displayName || (auth.role === "expert" ? "文遗知深" : "文化访客");
  const workCount = works.length;
  const readCount = recognitionHistory.length;
  const favoriteCount = favoriteIds.length;
  const feedbackCount = records.length;

  const stats = [
    { href: "/my-works" as Href, icon: "reader-outline" as IconName, label: "我的作品", value: workCount },
    { href: "/recognition-history" as Href, icon: "scan-outline" as IconName, label: "识读记录", value: readCount },
    { href: "/favorites" as Href, icon: "star-outline" as IconName, label: "收藏内容", value: favoriteCount },
    { href: "/feedback-history" as Href, icon: "chatbox-outline" as IconName, label: "反馈记录", value: feedbackCount },
  ];

  return (
    <HeritageScreen includeBottomInset={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={MASK_IMAGE} style={styles.maskBackdrop} />
          <View style={styles.heroShade} />

          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>个人中心</Text>
              <Text style={styles.kickerEn}>PERSONAL CENTER</Text>
            </View>
            <HeritagePressable onPress={() => router.push("/profile-settings" as Href)} style={styles.settingsButton}>
              <Ionicons color="#F5EFE4" name="settings-outline" size={24} />
            </HeritagePressable>
          </View>

          <View style={styles.identityRow}>
            <View style={styles.avatarFrame}>
              <Image source={auth.role === "expert" ? VASE_IMAGE : require("@/assets/images/avatar-maker.png")} style={styles.avatar} />
            </View>
            <View style={styles.identityCopy}>
              <View style={styles.nameRow}>
                <Text numberOfLines={1} style={styles.name}>{profileName}</Text>
                <View style={[styles.roleBadge, auth.role === "expert" && styles.expertBadge]}>
                  <Ionicons color={heritageColors.goldLight} name={auth.role === "expert" ? "ribbon-outline" : "leaf-outline"} size={12} />
                  <Text style={styles.roleText}>{roleLabel}</Text>
                </View>
              </View>
              <Text numberOfLines={2} style={styles.bio}>{auth.bio || roleIntros[auth.role]}</Text>
            </View>
            <Ionicons color="#DED6C8" name="chevron-forward" size={22} />
          </View>
        </View>

        <View style={styles.statsCard}>
          {stats.map((stat, index) => (
            <HeritagePressable
              key={stat.label}
              onPress={() => router.push(stat.href)}
              style={styles.statItem}
            >
              <Ionicons color={heritageColors.goldLight} name={stat.icon} size={20} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
              {index < stats.length - 1 ? <View style={styles.statDivider} /> : null}
            </HeritagePressable>
          ))}
        </View>

        {auth.isExpert ? (
          <View style={styles.expertPanel}>
            <View style={styles.panelHead}>
              <View style={styles.panelTitleRow}>
                <Ionicons color={heritageColors.goldLight} name="book-outline" size={20} />
                <View>
                  <Text style={styles.panelTitle}>知识条目维护</Text>
                  <Text style={styles.panelSubtitle}>提交或修改文化知识，审核通过后生效</Text>
                </View>
              </View>
              <View style={styles.expertOnlyBadge}>
                <Ionicons color={heritageColors.goldLight} name="ribbon-outline" size={12} />
                <Text style={styles.expertOnlyText}>专家权限</Text>
              </View>
            </View>
            <View style={styles.expertList}>
              {EXPERT_ITEMS.map((item, index) => (
                <HeritagePressable
                  key={item.label}
                  onPress={() => router.push({ pathname: "/knowledge-entry-editor", params: { mode: item.mode } })}
                  style={styles.expertRow}
                >
                  <View style={styles.expertIcon}>
                    <Ionicons color={heritageColors.goldLight} name={item.icon} size={25} />
                  </View>
                  <View style={styles.expertCopy}>
                    <Text style={styles.expertTitle}>{item.label}</Text>
                    <Text numberOfLines={1} style={styles.expertDescription}>{item.description}</Text>
                  </View>
                  <Ionicons color="#DDD3C5" name="chevron-forward" size={20} />
                  {index < EXPERT_ITEMS.length - 1 ? <View style={styles.expertDivider} /> : null}
                </HeritagePressable>
              ))}
            </View>
            <Text style={styles.reviewHint}>提交内容需管理员审核后生效</Text>
          </View>
        ) : null}

        <View style={styles.menuCard}>
          {FUNCTION_ITEMS.map((item, index) => (
            <HeritagePressable key={item.label} onPress={() => router.push(item.href)} style={styles.menuRow}>
              <View style={styles.menuIcon}>
                <Ionicons color={heritageColors.goldLight} name={item.icon} size={24} />
              </View>
              <View style={styles.menuCopy}>
                <Text style={styles.menuTitle}>{item.label}</Text>
                <Text numberOfLines={1} style={styles.menuDescription}>{item.description}</Text>
              </View>
              <Ionicons color="#D4CDC0" name="chevron-forward" size={20} />
              {index < FUNCTION_ITEMS.length - 1 ? <View style={styles.menuDivider} /> : null}
            </HeritagePressable>
          ))}
          <Image source={VASE_IMAGE} style={styles.menuWatermarkVase} />
          <Image source={EMBROIDERY_IMAGE} style={styles.menuWatermarkEmbroidery} />
          <Image source={MASK_IMAGE} style={styles.menuWatermarkMask} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>最近识读</Text>
          <HeritagePressable onPress={() => router.push("/recognition-history")} style={styles.allButton}>
            <Text style={styles.allText}>全部记录</Text>
            <Ionicons color="#8A8378" name="chevron-forward" size={17} />
          </HeritagePressable>
        </View>

        <View style={styles.recentList}>
          {recognitionHistory.slice(0, 2).map((item) => (
            <HeritagePressable key={item.id} onPress={() => router.push({ pathname: "/recognition-result", params: { sessionId: item.id } })} style={styles.recentCard}>
              <Image resizeMode={item.category === "ceramic" ? "contain" : "cover"} source={item.image} style={styles.recentImage} />
              <View style={styles.recentCopy}>
                <Text numberOfLines={2} style={styles.recentTitle}>{item.result}</Text>
                <View style={styles.timeRow}>
                  <Ionicons color="#827C72" name="time-outline" size={15} />
                  <Text style={styles.timeText}>{item.date}</Text>
                </View>
              </View>
              <Ionicons color="#D4CDC0" name="chevron-forward" size={20} />
            </HeritagePressable>
          ))}
        </View>

        <Text style={styles.footer}>让文化遗产 · 被看见 · 被理解 · 被传承</Text>
      </ScrollView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  allButton: { alignItems: "center", flexDirection: "row", gap: 2, paddingVertical: 8 },
  allText: { color: "#8A8378", fontSize: 12 },
  avatar: { borderRadius: 46, height: 92, width: 92 },
  avatarFrame: { borderColor: heritageColors.goldLight, borderRadius: 52, borderWidth: 1.4, padding: 4 },
  bio: { color: "#B5AEA3", fontSize: 13, lineHeight: 20, marginTop: 7 },
  content: { paddingBottom: 128 },
  expertBadge: { backgroundColor: "rgba(53,38,16,0.82)" },
  expertCopy: { flex: 1 },
  expertDescription: { color: "#9C9488", fontSize: 12, marginTop: 4 },
  expertDivider: { backgroundColor: "rgba(255,255,255,0.09)", bottom: 0, height: 1, left: 70, position: "absolute", right: 0 },
  expertIcon: { alignItems: "center", backgroundColor: "rgba(214,170,91,0.11)", borderRadius: 25, height: 50, justifyContent: "center", width: 50 },
  expertList: { borderColor: "rgba(214,170,91,0.22)", borderRadius: 13, borderWidth: 1, marginTop: 18, overflow: "hidden" },
  expertOnlyBadge: { alignItems: "center", borderColor: "rgba(214,170,91,0.46)", borderRadius: 13, borderWidth: 1, flexDirection: "row", gap: 4, paddingHorizontal: 8, paddingVertical: 5 },
  expertOnlyText: { color: heritageColors.goldLight, fontSize: 11 },
  expertPanel: { backgroundColor: "rgba(17,16,14,0.92)", borderColor: heritageColors.gold, borderRadius: 18, borderWidth: 1.3, marginHorizontal: 20, marginTop: 16, padding: 18 },
  expertRow: { alignItems: "center", flexDirection: "row", gap: 14, minHeight: 76, paddingHorizontal: 14, position: "relative" },
  expertTitle: { color: "#F2ECE1", fontFamily: "serif", fontSize: 17 },
  footer: { color: "#5B554E", fontSize: 11, letterSpacing: 1, marginTop: 22, textAlign: "center" },
  header: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 16 },
  hero: { height: 268, overflow: "hidden", position: "relative" },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.36)" },
  identityCopy: { flex: 1 },
  identityRow: { alignItems: "center", bottom: 20, flexDirection: "row", gap: 15, left: 22, position: "absolute", right: 20 },
  kicker: { color: "#F4EBDD", fontFamily: "serif", fontSize: 24, letterSpacing: 2 },
  kickerEn: { color: "#7B684B", fontSize: 10, letterSpacing: 2, marginTop: 3 },
  maskBackdrop: { height: 296, opacity: 0.58, position: "absolute", right: -120, top: -16, transform: [{ scaleX: -1 }], width: 474 },
  menuCard: { backgroundColor: "rgba(17,16,14,0.94)", borderColor: "#4A4337", borderRadius: 18, borderWidth: 1, marginHorizontal: 20, marginTop: 18, overflow: "hidden", paddingHorizontal: 14, position: "relative" },
  menuCopy: { flex: 1 },
  menuDescription: { color: "#8A8378", fontSize: 12, marginTop: 5 },
  menuDivider: { backgroundColor: "rgba(255,255,255,0.09)", bottom: 0, height: 1, left: 54, position: "absolute", right: 0 },
  menuIcon: { alignItems: "center", backgroundColor: "rgba(214,170,91,0.11)", borderRadius: 22, height: 44, justifyContent: "center", width: 44 },
  menuRow: { alignItems: "center", flexDirection: "row", gap: 14, minHeight: 80, position: "relative" },
  menuTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 18 },
  menuWatermarkEmbroidery: { height: 76, opacity: 0.14, position: "absolute", right: -6, top: 145, width: 110 },
  menuWatermarkMask: { height: 96, opacity: 0.15, position: "absolute", bottom: -10, right: -14, transform: [{ scaleX: -1 }], width: 146 },
  menuWatermarkVase: { height: 92, opacity: 0.14, position: "absolute", right: -4, top: 12, width: 82 },
  name: { color: "#F5EFE4", flexShrink: 1, fontFamily: "serif", fontSize: 24, letterSpacing: 1 },
  nameRow: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 9 },
  panelHead: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between", gap: 12 },
  panelSubtitle: { color: "#9C9488", fontSize: 12, marginTop: 5 },
  panelTitle: { color: "#F5EFE4", fontFamily: "serif", fontSize: 19 },
  panelTitleRow: { alignItems: "flex-start", flex: 1, flexDirection: "row", gap: 10 },
  recentCard: { alignItems: "center", backgroundColor: "rgba(15,15,14,0.95)", borderColor: "#40392F", borderRadius: 16, borderWidth: 1, flexDirection: "row", height: 96, overflow: "hidden", paddingRight: 12 },
  recentCopy: { flex: 1, paddingHorizontal: 12 },
  recentImage: { backgroundColor: "#070707", height: "100%", width: 116 },
  recentList: { gap: 10, marginHorizontal: 20 },
  recentTitle: { color: "#E8DECC", fontFamily: "serif", fontSize: 14, lineHeight: 20 },
  reviewHint: { color: "#8C8477", fontSize: 11, marginTop: 13, textAlign: "center" },
  roleBadge: { alignItems: "center", borderColor: "#856738", borderRadius: 14, borderWidth: 1, flexDirection: "row", gap: 4, paddingHorizontal: 9, paddingVertical: 5 },
  roleText: { color: heritageColors.goldLight, fontSize: 12 },
  sectionHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginHorizontal: 22, marginTop: 22 },
  sectionTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 18, letterSpacing: 1 },
  settingsButton: { alignItems: "center", height: 42, justifyContent: "center", width: 42 },
  statDivider: { backgroundColor: "#3C362C", height: 54, position: "absolute", right: 0, top: 12, width: 1 },
  statItem: { alignItems: "center", flex: 1, justifyContent: "center", minHeight: 82, position: "relative" },
  statLabel: { color: "#AAA195", fontSize: 11, marginTop: 5 },
  statsCard: { backgroundColor: "rgba(17,16,14,0.94)", borderColor: "#4A4337", borderRadius: 14, borderWidth: 1, flexDirection: "row", marginHorizontal: 20, marginTop: -6, overflow: "hidden" },
  statValue: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 21, marginTop: 5 },
  timeRow: { alignItems: "center", flexDirection: "row", gap: 5, marginTop: 8 },
  timeText: { color: "#827C72", fontSize: 11 },
});
