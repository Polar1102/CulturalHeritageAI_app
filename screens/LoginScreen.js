import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

export default function LoginScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.logo}>扎染图案生成与协同设计系统</Text>
        <Text style={styles.title}>欢迎登录</Text>
        <Text style={styles.subtitle}>进入 APP 端创作与作品管理平台</Text>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="请输入账号"
            placeholderTextColor="#94A3B8"
          />

          <TextInput
            style={styles.input}
            placeholder="请输入密码"
            placeholderTextColor="#94A3B8"
            secureTextEntry
          />

          <TouchableOpacity style={styles.loginButton}>
            <Text style={styles.loginButtonText}>登录</Text>
          </TouchableOpacity>

          <TouchableOpacity>
            <Text style={styles.registerText}>还没有账号？立即注册</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.footerText}>Tie-Dye AI Design APP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 4,
  },
  logo: {
    fontSize: 18,
    fontWeight: "700",
    color: "#162B5B",
    textAlign: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 28,
  },
  form: {
    gap: 14,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "#D9E2EC",
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#0F172A",
    backgroundColor: "#F8FAFC",
  },
  loginButton: {
    height: 50,
    borderRadius: 16,
    backgroundColor: "#162B5B",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  registerText: {
    fontSize: 14,
    color: "#1E88A8",
    textAlign: "center",
    marginTop: 4,
  },
  footerText: {
    marginTop: 24,
    fontSize: 13,
    color: "#94A3B8",
  },
});
