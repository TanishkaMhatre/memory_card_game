import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import Colors from "@/constants/colors";

export default function IndexScreen() {
  useEffect(() => {
    const goToLogin = async () => {
      try {
        router.replace("/login" as any);
      } catch (error) {
        console.log("Navigation error:", error);
        router.replace("/login" as any);
      }
    };

    goToLogin();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ActivityIndicator size="large" color={Colors.accent} />
    </View>
  );
}