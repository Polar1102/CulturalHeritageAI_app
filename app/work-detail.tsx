import Ionicons from "@expo/vector-icons/Ionicons";
import { Image as WorkImage } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { Share, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { mobileTheme as ui } from "@/constants/mobile-theme";

import { request, tokenStorage } from "@/api";
import { FavoriteButton } from "@/components/favorite-button";
import { QueryState } from "@/components/query-state";
import {
  HeritagePressable,
  HeritageHeader,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { useDataQuery } from "@/hooks/use-data-query";
import { dataSourceMode, heritageData, type DisplayWork } from "@/services/data";

type WorkComment = { comment_id: number; username: string; content: string };

export default function WorkDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const loadWork = useCallback(() => heritageData.getWork(params.id), [params.id]);
  const { data: work, error, reload: reloadWork } = useDataQuery<DisplayWork | null>(loadWork, null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [shareNotice, setShareNotice] = useState("");
  const posting = useRef(false);
  const workId = work?.id;
  const loadComments = useCallback(() =>
    dataSourceMode === "api" && commentsOpen && workId
      ? request<WorkComment[]>({ method: "GET", url: `/works/${encodeURIComponent(workId)}/comments` })
      : Promise.resolve([]), [commentsOpen, workId]);
  const { data: comments, error: commentError, loading: commentsLoading, reload } =
    useDataQuery(loadComments, [] as WorkComment[]);

  if (!work) {
    return (
      <HeritageScreen usePhoneWidth>
        <HeritageHeader title="作品详情" onBack={() => router.back()} />
        <QueryState message={error ?? "正在加载作品"} state={error ? "error" : "loading"}
          onRetry={() => void reloadWork()} />
      </HeritageScreen>
    );
  }

  const shareWork = async () => {
    setShareNotice("");
    const message = `${work.title} · ${work.author}`;
    try {
      if (Platform.OS === "web") {
        if (navigator.share) await navigator.share({ title: work.title, text: message });
        else if (navigator.clipboard) {
          await navigator.clipboard.writeText(message);
          setShareNotice("作品信息已复制");
        } else setShareNotice("当前浏览器无法分享作品");
      } else await Share.share({ message });
    } catch (reason) {
      if (!(reason instanceof Error && reason.name === "AbortError")) setShareNotice("分享失败，请重试");
    } finally {
      setMenuOpen(false);
    }
  };
  const postComment = async () => {
    const content = draft.trim();
    if (!content || posting.current) return;
    posting.current = true;
    setNotice("");
    try {
      const tokens = await tokenStorage.get();
      if (!tokens?.userId) {
        setNotice("请先登录，已有账号可退出后重新登录。");
        return;
      }
      await request({
        method: "POST",
        url: "/comments",
        data: { work_id: Number(work.id), user_id: Number(tokens.userId), content },
      });
      setDraft("");
      await reload();
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : "评论提交失败");
    } finally {
      posting.current = false;
    }
  };

  return (
    <HeritageScreen usePhoneWidth>
      <HeritageHeader title="作品详情" onBack={() => router.back()} right={
        work.visibility !== "private" ? (
          <HeritagePressable accessibilityLabel="更多操作" accessibilityState={{ expanded: menuOpen }}
            onPress={() => setMenuOpen(true)} style={styles.roundButton}>
            <Ionicons color={ui.color.text} name="ellipsis-horizontal" size={23} />
          </HeritagePressable>
        ) : undefined
      } />
      <ScrollView contentContainerStyle={styles.content} automaticallyAdjustKeyboardInsets
        keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.imageStage}>
          <WorkImage cachePolicy="none"
            contentFit="contain"
            source={work.image}
            style={styles.heroImage}
          />
        </View>

        <View style={styles.detailBody}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{work.title}</Text>
            {work.visibility !== "private" ? <FavoriteButton id={work.id} large /> : null}
          </View>

          <View style={styles.creatorRow}>
            <Image source={work.avatar} style={styles.avatar} />
            <Text numberOfLines={1} style={styles.author}>{work.author}</Text>
            {work.level ? <Text style={styles.level}>{work.level}</Text> : null}
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{work.categoryLabel}</Text>
            </View>
          </View>

          {work.path.length > 0 ? <View style={styles.pathCard}>
            <View style={styles.pathTitleRow}>
              <Ionicons color={heritageColors.gold} name="trail-sign-outline" size={18} />
              <Text style={styles.pathTitle}>识别路径</Text>
            </View>
            <View style={styles.pathBody}>
              <Text style={styles.pathText}>
                {work.path.join(" / ")}
              </Text>
            </View>
          </View> : null}

          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{work.date}</Text>
            <Ionicons color="#777169" name="earth-outline" size={15} />
            <Text style={styles.metaText}>{work.visibility === "private" ? "仅自己可见" : "公开"}</Text>
          </View>
          <Text style={styles.description}>{work.description}</Text>
          {shareNotice ? <Text accessibilityRole="alert" style={styles.metaText}>{shareNotice}</Text> : null}

          <View style={styles.tagRow}>
            {work.tags.map((tag, index) => (
              <View key={tag} style={[styles.tag, tagStyles[index % tagStyles.length]]}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.actionCards}>
            <HeritagePressable
              onPress={() => router.push({ pathname: "/knowledge-explore", params: { q: work.title } })}
              style={styles.actionCard}
            >
              <Ionicons color={heritageColors.gold} name="book-outline" size={30} />
              <View style={styles.actionCopy}>
                <Text style={styles.actionTitle}>知识解读</Text>
                <Text numberOfLines={1} style={styles.actionSubtitle}>深入了解作品背后的文化</Text>
              </View>
              <Ionicons color="#BDB6AC" name="chevron-forward" size={19} />
            </HeritagePressable>
            <HeritagePressable
              onPress={() => router.push({ pathname: "/knowledge-graph", params: { id: work.id } })}
              style={styles.actionCard}
            >
              <Ionicons color={heritageColors.gold} name="git-network-outline" size={30} />
              <View style={styles.actionCopy}>
                <Text style={styles.actionTitle}>关联图谱</Text>
                <Text numberOfLines={1} style={styles.actionSubtitle}>探索更多关联与线索</Text>
              </View>
              <Ionicons color="#BDB6AC" name="chevron-forward" size={19} />
            </HeritagePressable>
          </View>

          <HeritagePressable accessibilityState={{ expanded: commentsOpen }} onPress={() => setCommentsOpen((open) => !open)} style={styles.commentCard}>
            <Ionicons color={heritageColors.gold} name="chatbubble-ellipses-outline" size={23} />
            <Text style={styles.commentTitle}>{commentsOpen ? "收起评论" : "查看评论"}</Text>
            <Ionicons color="#BDB6AC" name={commentsOpen ? "chevron-up" : "chevron-down"} size={19} />
          </HeritagePressable>
          {commentsOpen ? (
            <View style={styles.commentsPanel}>
              {dataSourceMode === "api" ? (
                <>
                  {commentsLoading ? <Text style={styles.commentCount}>正在加载评论</Text> : null}
                  {commentError ? (
                    <HeritagePressable onPress={() => void reload()}>
                      <Text style={styles.commentCount}>{commentError} · 点击重试</Text>
                    </HeritagePressable>
                  ) : null}
                  {!commentsLoading && !commentError && !comments.length ? (
                    <Text style={styles.commentCount}>暂无评论</Text>
                  ) : null}
                  {comments.map((comment) => (
                    <Text key={comment.comment_id} style={styles.commentTitle}>
                      {comment.username} · {comment.content}
                    </Text>
                  ))}
                  <TextInput accessibilityLabel="评论内容" multiline placeholder="写一条评论" placeholderTextColor="#A49B8E"
                    value={draft} onChangeText={setDraft} style={styles.commentInput} />
                  <HeritagePressable disabled={!draft.trim()} onPress={postComment} style={styles.menuAction}>
                    <Text style={styles.commentTitle}>发送评论</Text>
                  </HeritagePressable>
                  {notice ? <Text style={styles.commentCount}>{notice}</Text> : null}
                </>
              ) : <Text style={styles.commentCount}>连接后端后可查看和发送评论</Text>}
            </View>
          ) : null}
        </View>
      </ScrollView>
      <Modal transparent visible={menuOpen && work.visibility !== "private"} animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.menuOverlay}>
          <Pressable accessibilityLabel="关闭更多操作" style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)} />
          <SafeAreaView edges={["bottom"]} style={styles.menuSheet}>
            <HeritagePressable onPress={shareWork} style={styles.menuAction}>
              <Ionicons color={ui.color.accent} name="share-outline" size={20} />
              <Text style={styles.commentTitle}>分享作品</Text>
            </HeritagePressable>
            <HeritagePressable onPress={() => setMenuOpen(false)} style={styles.menuAction}>
              <Text style={styles.commentTitle}>取消</Text>
            </HeritagePressable>
          </SafeAreaView>
        </View>
      </Modal>
    </HeritageScreen>
  );
}

const tagStyles = [
  { backgroundColor: "rgba(123,45,39,0.42)" },
  { backgroundColor: "rgba(80,82,45,0.34)" },
  { backgroundColor: "rgba(48,67,100,0.4)" },
];

const styles = StyleSheet.create({
  actionCard: {
    alignItems: "center",
    backgroundColor: "#11110F",
    borderColor: "#4A443A",
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: 11,
    minHeight: 68,
    paddingHorizontal: 14,
  },
  actionCards: { gap: 10, marginTop: 20 },
  actionCopy: { flex: 1 },
  actionSubtitle: { color: "#78736C", fontSize: 10, marginTop: 6 },
  actionTitle: { color: heritageColors.goldLight, fontFamily: "serif", fontSize: 17 },
  author: { color: ui.color.text, fontSize: 14, flexShrink: 1, fontWeight: "700" },
  avatar: { borderRadius: 21, height: 42, width: 42 },
  categoryBadge: { backgroundColor: "rgba(120,43,38,0.44)", borderRadius: 5, marginLeft: "auto", paddingHorizontal: 9, paddingVertical: 5 },
  categoryBadgeText: { color: "#D88B80", fontSize: 11 },
  commentCard: {
    alignItems: "center",
    backgroundColor: "#11110F",
    borderColor: "#3B3832",
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    height: 62,
    marginTop: 14,
    paddingHorizontal: 16,
  },
  commentCount: { color: "#8A857D", flex: 1, fontSize: 13 },
  commentTitle: { color: "#D8D0C4", fontSize: 15 },
  commentInput: { minHeight: ui.size.touch, borderColor: ui.color.border, borderWidth: 1, borderRadius: ui.radius.control, padding: 10, color: ui.color.text, fontSize: ui.size.body },
  commentsPanel: { gap: 12, padding: 14 },
  content: { paddingBottom: 28 },
  creatorRow: { alignItems: "center", flexDirection: "row", gap: 9, marginTop: 18 },
  description: { color: ui.color.muted, fontSize: ui.size.body, lineHeight: 24, marginTop: 13 },
  detailBody: { paddingHorizontal: ui.space.gutter, paddingTop: 16 },
  heroImage: { height: "100%", width: "100%" },
  imageStage: { aspectRatio: 4 / 3, marginHorizontal: ui.space.gutter, backgroundColor: ui.color.surface, borderRadius: ui.radius.card, overflow: "hidden" },
  loadingBack: { borderColor: heritageColors.gold, borderRadius: 18, borderWidth: 1, marginTop: 18, paddingHorizontal: 20, paddingVertical: 9 },
  loadingBackText: { color: heritageColors.goldLight, fontSize: 12 },
  loadingState: { alignItems: "center", flex: 1, justifyContent: "center" },
  loadingText: { color: "#8A847B", fontSize: 13, marginTop: 12 },
  level: { borderColor: "#876A3C", borderRadius: 11, borderWidth: 1, color: heritageColors.goldLight, fontSize: 10, paddingHorizontal: 8, paddingVertical: 3 },
  metaRow: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 15 },
  metaText: { color: "#77736C", fontSize: 12 },
  pathBody: { alignItems: "center", flexDirection: "row", gap: 8, marginTop: 10 },
  pathCard: { backgroundColor: "#11110F", borderColor: "#484239", borderRadius: 14, borderWidth: 1, marginTop: 18, padding: 14 },
  pathText: { color: "#C2BBB0", flex: 1, fontSize: 13, lineHeight: 21 },
  pathTitle: { color: heritageColors.goldLight, fontSize: 13, fontWeight: "700" },
  pathTitleRow: { alignItems: "center", flexDirection: "row", gap: 8 },
  roundButton: { alignItems: "center", backgroundColor: "rgba(0,0,0,0.42)", borderRadius: 22, height: 44, justifyContent: "center", width: 44 },
  tag: { borderRadius: 6, paddingHorizontal: 10, paddingVertical: 7 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 15 },
  tagText: { color: "#C8B59A", fontSize: 11 },
  title: { color: ui.color.text, flex: 1, fontFamily: "serif", fontSize: ui.size.title, lineHeight: 34 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: 12 },
  menuOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.58)", justifyContent: "flex-end", alignItems: "center" },
  menuSheet: { width: "100%", maxWidth: 480, backgroundColor: ui.color.surface, borderTopLeftRadius: ui.radius.card, borderTopRightRadius: ui.radius.card, paddingHorizontal: ui.space.gutter, paddingTop: 8 },
  menuAction: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: ui.size.touch, paddingHorizontal: 8 },
});
