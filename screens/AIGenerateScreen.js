import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function AIGenerateScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI生成页（占位）</Text>

      <TouchableOpacity onPress={() => router.push("/GalleryScreen")}>
        <Text style={styles.btn}>去作品页</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 20, fontWeight: "600" },
  btn: { marginTop: 20, color: "#1E88A8" },
});
