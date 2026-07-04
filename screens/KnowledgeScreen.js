import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function KnowledgeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>知识库（占位）</Text>

      <TouchableOpacity onPress={() => router.push("/ProfileScreen")}>
        <Text style={styles.btn}>去我的</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "600" },
  btn: { marginTop: 20, color: "#1E88A8" },
});
