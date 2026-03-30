import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { registerUser } from "@/lib/api";
import { saveUser } from "@/lib/auth";

export default function SignupScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();

    if (!trimmedUsername || !trimmedPassword) {
      Alert.alert("Error", "Please enter username and password");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        username: trimmedUsername,
        password: trimmedPassword,
      };

      console.log("SIGNUP START:", payload);

      const data = await registerUser(payload);

      console.log("SIGNUP SUCCESS:", data);

      await saveUser(data.user);
      router.replace("/game" as any);
    } catch (error: any) {
      console.log("SIGNUP ERROR:", error);

      Alert.alert(
        "Signup Failed",
        error?.message || JSON.stringify(error) || "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.subtitle}>Sign up to start playing</Text>

      <TextInput
        placeholder="Username"
        placeholderTextColor="#888"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="default"
        editable={!loading}
      />

      <TextInput
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="default"
        editable={!loading}
      />

      <Pressable
        style={({ pressed }) => [
          styles.button,
          {
            opacity: loading ? 0.7 : pressed ? 0.85 : 1,
          },
        ]}
        onPress={handleSignup}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Creating..." : "Sign Up"}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/login" as any)}
        disabled={loading}
      >
        <Text style={styles.link}>Already have an account? Login</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "white",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#bbb",
    marginBottom: 24,
    textAlign: "center",
  },
  input: {
    backgroundColor: "#1e1e1e",
    color: "white",
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
  },
  button: {
    backgroundColor: Colors.accent,
    padding: 14,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 18,
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },
  link: {
    color: Colors.accent,
    textAlign: "center",
    fontSize: 15,
  },
});