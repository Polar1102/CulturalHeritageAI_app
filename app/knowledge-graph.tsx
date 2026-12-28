import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  HeritageHeader,
  HeritageScreen,
  heritageColors,
} from "@/components/heritage-recognition-ui";
import { useDataQuery } from "@/hooks/use-data-query";
import { heritageData, type DisplayWork } from "@/services/data";

export default function KnowledgeGraphScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const loadWork = useCallback(() => heritageData.getWork(params.id), [params.id]);
  const { data: work, error } = useDataQuery<DisplayWork | null>(loadWork, null);

  if (!work) {
    return (
      <HeritageScreen>
        <HeritageHeader onBack={() => router.back()} title="关联图谱" />
        <View style={styles.loadingState}>
          <Text style={styles.loadingText}>{error ?? "正在加载关联数据"}</Text>
        </View>
      </HeritageScreen>
    );
  }
  const nodes = work.path.slice(0, 5);

  return (
    <HeritageScreen>
      <HeritageHeader onBack={() => router.back()} title="关联图谱" />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>CULTURAL KNOWLEDGE GRAPH</Text>
        <Text style={styles.title}>{work.title}</Text>
        <View style={styles.graph}>
          <View style={[styles.line, styles.lineOne]} />
          <View style={[styles.line, styles.lineTwo]} />
          <View style={[styles.line, styles.lineThree]} />
          <View style={[styles.line, styles.lineFour]} />
          <View style={styles.centerNode}>
            <Ionicons color="#17130C" name="sparkles" size={24} />
            <Text style={styles.centerText}>{work.categoryLabel}</Text>
          </View>
          {nodes.map((node, index) => (
            <View key={node} style={[styles.node, nodePositions[index]]}>
              <Text numberOfLines={2} style={styles.nodeText}>{node}</Text>
            </View>
          ))}
        </View>
        <View style={styles.legend}>
          <Ionicons color={heritageColors.gold} name="git-network-outline" size={19} />
          <Text style={styles.legendText}>关联节点将随知识数据持续扩展</Text>
        </View>
      </View>
    </HeritageScreen>
  );
}

const nodePositions = [
  { left: 14, top: 70 },
  { right: 12, top: 78 },
  { left: 20, bottom: 70 },
  { right: 16, bottom: 62 },
  { alignSelf: "center" as const, bottom: 5 },
];

const styles = StyleSheet.create({
  centerNode: { alignItems: "center", backgroundColor: heritageColors.goldLight, borderRadius: 52, height: 104, justifyContent: "center", left: "50%", marginLeft: -52, marginTop: -52, position: "absolute", top: "50%", width: 104, zIndex: 2 },
  centerText: { color: "#17130C", fontFamily: "serif", fontSize: 15, marginTop: 6 },
  content: { flex: 1, paddingHorizontal: 20 },
  eyebrow: { color: heritageColors.gold, fontSize: 9, letterSpacing: 2, marginTop: 22, textAlign: "center" },
  graph: { alignSelf: "center", borderColor: "rgba(214,170,91,0.24)", borderRadius: 170, borderWidth: 1, height: 340, marginTop: 52, position: "relative", width: 340 },
  legend: { alignItems: "center", alignSelf: "center", backgroundColor: "#10100F", borderColor: "#38342E", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 9, marginTop: 42, paddingHorizontal: 16, paddingVertical: 12 },
  legendText: { color: "#7D776E", fontSize: 11 },
  loadingState: { alignItems: "center", flex: 1, justifyContent: "center" },
  loadingText: { color: "#7D776E", fontSize: 12 },
  line: { backgroundColor: "rgba(214,170,91,0.34)", height: 1, left: "50%", position: "absolute", top: "50%", width: 125 },
  lineFour: { transform: [{ rotate: "145deg" }] },
  lineOne: { transform: [{ rotate: "-145deg" }] },
  lineThree: { transform: [{ rotate: "35deg" }] },
  lineTwo: { transform: [{ rotate: "-35deg" }] },
  node: { alignItems: "center", backgroundColor: "#121210", borderColor: "#5A4D39", borderRadius: 33, borderWidth: 1, height: 66, justifyContent: "center", paddingHorizontal: 8, position: "absolute", width: 66, zIndex: 3 },
  nodeText: { color: "#CEC4B4", fontSize: 11, textAlign: "center" },
  title: { color: heritageColors.text, fontFamily: "serif", fontSize: 24, marginTop: 12, textAlign: "center" },
});
