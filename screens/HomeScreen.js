import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>首页（占位）</Text>

      <TouchableOpacity onPress={() => router.push("/AIGenerateScreen")}>
        <Text style={styles.btn}>进入 AI生成</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "600" },
  btn: { marginTop: 20, color: "#1E88A8" },
});
