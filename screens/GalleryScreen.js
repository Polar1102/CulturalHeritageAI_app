import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function GalleryScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>作品广场（占位）</Text>

      <TouchableOpacity onPress={() => router.push("/KnowledgeScreen")}>
        <Text style={styles.btn}>去知识库</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "600" },
  btn: { marginTop: 20, color: "#1E88A8" },
});
