import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/components/auth-context";
import { FluidPressable } from "@/components/tiedye-ui";

const DESIGN_RATIO = 9 / 19.5;
const GOLD = "#D6AA5B";
const GOLD_LIGHT = "#EBCB8A";

const INITIAL_ENTRIES = [
  { category: "脸谱", summary: "关羽红色脸谱与忠勇文化意象。", title: "关羽脸谱解析" },
  { category: "瓷器", summary: "清代青花云龙纹的器型、纹样与文化寓意。", title: "清代青花云龙纹" },
];

export default function KnowledgeEntryEditorScreen() {
  const router = useRouter();
  const { height, width } = useWindowDimensions();
  const { isExpert } = useAuth();
  const frameWidth = Math.min(width, height * DESIGN_RATIO, 430);
  const [entries, setEntries] = useState(INITIAL_ENTRIES);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [summary, setSummary] = useState("");
  const [notice, setNotice] = useState("");

  const editEntry = (index: number) => {
    const entry = entries[index];
    setEditingIndex(index);
    setTitle(entry.title);
    setCategory(entry.category);
    setSummary(entry.summary);
    setNotice("");
  };

  const newEntry = () => {
    setEditingIndex(null);
    setTitle("");
    setCategory("");
    setSummary("");
    setNotice("");
  };

  const saveEntry = () => {
    if (!title.trim() || !category.trim() || !summary.trim()) {
      setNotice("请完整填写条目名称、类别和内容摘要");
      return;
    }
    const next = { category: category.trim(), summary: summary.trim(), title: title.trim() };
    if (editingIndex === null) {
      setEntries((current) => [next, ...current]);
      setEditingIndex(0);
    } else {
      setEntries((current) => current.map((item, index) => (index === editingIndex ? next : item)));
    }
    setNotice("条目已保存到本地草稿，后端接入后将在此提交审核");
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safe}>
      <StatusBar style="light" />
      <View style={[styles.frame, { width: frameWidth }]}> 
        <View style={styles.header}>
          <FluidPressable onPress={() => router.back()} style={styles.headerButton}>
            <Ionicons color="#F0E8DA" name="chevron-back" size={23} />
          </FluidPressable>
          <View style={styles.headerCopy}>
            <Text style={styles.headerTitle}>知识维护</Text>
            <Text style={styles.headerSubtitle}>文化专家工作台</Text>
          </View>
          <FluidPressable onPress={newEntry} style={styles.newButton}>
            <Ionicons color="#17130D" name="add" size={17} />
            <Text style={styles.newButtonText}>新建</Text>
          </FluidPressable>
        </View>

        {!isExpert ? (
          <View style={styles.deniedState}>
            <Ionicons color={GOLD} name="shield-outline" size={42} />
            <Text style={styles.deniedTitle}>文化专家专属功能</Text>
            <Text style={styles.deniedText}>请使用文化专家身份注册或登录后提交、修改知识条目。</Text>
            <FluidPressable onPress={() => router.replace("/register")} style={styles.applyButton}>
              <Text style={styles.applyButtonText}>选择专家身份</Text>
            </FluidPressable>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.sectionTitle}>已有条目</Text>
            <View style={styles.entryList}>
              {entries.map((entry, index) => (
                <FluidPressable
                  key={`${entry.title}-${index}`}
                  onPress={() => editEntry(index)}
                  style={[styles.entryCard, editingIndex === index && styles.entryCardActive]}
                >
                  <View style={styles.entryIcon}>
                    <Ionicons color={GOLD_LIGHT} name="document-text-outline" size={20} />
                  </View>
                  <View style={styles.entryCopy}>
                    <Text numberOfLines={1} style={styles.entryTitle}>
                      {entry.title}
                    </Text>
                    <Text numberOfLines={1} style={styles.entryMeta}>
                      {entry.category} · 点击修改
                    </Text>
                  </View>
                  <Ionicons color="#8C857A" name="chevron-forward" size={18} />
                </FluidPressable>
              ))}
            </View>

            <View style={styles.editorCard}>
              <View style={styles.editorHeader}>
                <Text style={styles.editorTitle}>{editingIndex === null ? "新建知识条目" : "修改知识条目"}</Text>
                <View style={styles.draftTag}>
                  <Text style={styles.draftTagText}>草稿</Text>
                </View>
              </View>

              <Text style={styles.label}>条目名称</Text>
              <TextInput
                onChangeText={setTitle}
                placeholder="例如：关羽脸谱解析"
                placeholderTextColor="#6F6A63"
                selectionColor={GOLD}
                style={styles.input}
                value={title}
              />

              <Text style={styles.label}>所属类别</Text>
              <TextInput
                onChangeText={setCategory}
                placeholder="瓷器 / 刺绣 / 脸谱"
                placeholderTextColor="#6F6A63"
                selectionColor={GOLD}
                style={styles.input}
                value={category}
              />

              <Text style={styles.label}>内容摘要</Text>
              <TextInput
                multiline
                onChangeText={setSummary}
                placeholder="填写条目的文化背景、工艺特征与参考依据"
                placeholderTextColor="#6F6A63"
                selectionColor={GOLD}
                style={[styles.input, styles.summaryInput]}
                textAlignVertical="top"
                value={summary}
              />

              {notice ? <Text style={styles.notice}>{notice}</Text> : null}
              <FluidPressable onPress={saveEntry} style={styles.saveButton}>
                <Ionicons color="#17130D" name="cloud-upload-outline" size={19} />
                <Text style={styles.saveButtonText}>保存并提交审核</Text>
              </FluidPressable>
            </View>
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  applyButton: {
    alignItems: "center",
    backgroundColor: GOLD_LIGHT,
    borderRadius: 20,
    height: 42,
    justifyContent: "center",
    marginTop: 22,
    paddingHorizontal: 24,
  },
  applyButtonText: { color: "#17130D", fontSize: 13, fontWeight: "700" },
  content: { paddingBottom: 28, paddingHorizontal: 18 },
  deniedState: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 44,
  },
  deniedText: { color: "#817B72", fontSize: 12, lineHeight: 20, marginTop: 10, textAlign: "center" },
  deniedTitle: { color: "#EFE7D9", fontFamily: "serif", fontSize: 20, marginTop: 16 },
  draftTag: {
    borderColor: "rgba(214,170,91,0.45)",
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  draftTagText: { color: GOLD_LIGHT, fontSize: 9 },
  editorCard: {
    backgroundColor: "#10100F",
    borderColor: "rgba(214,170,91,0.25)",
    borderRadius: 18,
    borderWidth: 1,
    marginTop: 22,
    padding: 17,
  },
  editorHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" },
  editorTitle: { color: "#EFE7D9", fontFamily: "serif", fontSize: 18 },
  entryCard: {
    alignItems: "center",
    backgroundColor: "#10100F",
    borderColor: "rgba(255,255,255,0.09)",
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: "row",
    gap: 11,
    minHeight: 62,
    padding: 10,
  },
  entryCardActive: { borderColor: "rgba(214,170,91,0.6)" },
  entryCopy: { flex: 1 },
  entryIcon: {
    alignItems: "center",
    backgroundColor: "rgba(214,170,91,0.1)",
    borderRadius: 10,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  entryList: { gap: 8 },
  entryMeta: { color: "#817B72", fontSize: 10, marginTop: 5 },
  entryTitle: { color: "#E9E1D4", fontSize: 14 },
  frame: { flex: 1 },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 66,
    paddingHorizontal: 14,
  },
  headerButton: { alignItems: "center", height: 40, justifyContent: "center", width: 40 },
  headerCopy: { flex: 1, marginLeft: 6 },
  headerSubtitle: { color: "#7C766E", fontSize: 9.5, marginTop: 2 },
  headerTitle: { color: "#F0E8DA", fontFamily: "serif", fontSize: 19 },
  input: {
    backgroundColor: "#191918",
    borderColor: "rgba(255,255,255,0.1)",
    borderRadius: 10,
    borderWidth: 1,
    color: "#EEE6D9",
    fontSize: 12,
    height: 47,
    paddingHorizontal: 13,
  },
  label: { color: "#B8AEA0", fontSize: 11, marginBottom: 7, marginTop: 15 },
  newButton: {
    alignItems: "center",
    backgroundColor: GOLD_LIGHT,
    borderRadius: 16,
    flexDirection: "row",
    gap: 3,
    height: 32,
    paddingHorizontal: 10,
  },
  newButtonText: { color: "#17130D", fontSize: 10.5, fontWeight: "700" },
  notice: { color: "#A79C8C", fontSize: 10, lineHeight: 16, marginTop: 12 },
  safe: { alignItems: "center", backgroundColor: "#050505", flex: 1 },
  saveButton: {
    alignItems: "center",
    backgroundColor: GOLD_LIGHT,
    borderRadius: 12,
    flexDirection: "row",
    gap: 8,
    height: 46,
    justifyContent: "center",
    marginTop: 16,
  },
  saveButtonText: { color: "#17130D", fontSize: 13, fontWeight: "700" },
  sectionTitle: { color: GOLD_LIGHT, fontFamily: "serif", fontSize: 16, marginBottom: 11, marginTop: 8 },
  summaryInput: { height: 112, paddingTop: 12 },
});
