import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { getLeaderboard } from "@/lib/api";

type Difficulty = "easy" | "medium" | "hard";

type LeaderboardItem = {
  _id?: string;
  username: string;
  difficulty: Difficulty;
  moves: number;
  time: number;
  createdAt?: string;
};

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

function formatTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function LeaderboardScreen() {
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [scores, setScores] = useState<LeaderboardItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchScores = async (selectedDifficulty: Difficulty) => {
    try {
      setLoading(true);
      const data = await getLeaderboard(selectedDifficulty);
      setScores(Array.isArray(data) ? data : []);
    } catch (error) {
      console.log("Leaderboard fetch error:", error);
      setScores([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores(difficulty);
  }, [difficulty]);

  const renderItem = ({
    item,
    index,
  }: {
    item: LeaderboardItem;
    index: number;
  }) => {
    const rank = index + 1;

    return (
      <View style={styles.scoreCard}>
        <View style={styles.rankWrap}>
          <Text style={styles.rankText}>#{rank}</Text>
        </View>

        <View style={styles.scoreInfo}>
          <Text style={styles.username}>{item.username}</Text>
          <Text style={styles.scoreMeta}>
            {item.moves} moves • {formatTime(item.time)}
          </Text>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.difficulty}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>

        <Text style={styles.title}>Leaderboard</Text>

        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.filterRow}>
        {DIFFICULTIES.map((level) => {
          const active = difficulty === level;

          return (
            <Pressable
              key={level}
              onPress={() => setDifficulty(level)}
              style={({ pressed }) => [
                styles.filterButton,
                active && styles.filterButtonActive,
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  active && styles.filterButtonTextActive,
                ]}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={Colors.accent} />
          <Text style={styles.loadingText}>Loading leaderboard...</Text>
        </View>
      ) : scores.length === 0 ? (
        <View style={styles.centerContent}>
          <Ionicons name="trophy-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No scores yet</Text>
          <Text style={styles.emptyText}>
            Play a game and finish it to appear on the leaderboard.
          </Text>
        </View>
      ) : (
        <FlatList
          data={scores}
          keyExtractor={(item, index) => item._id || `${item.username}-${index}`}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerSpacer: {
    width: 40,
  },
  title: {
    fontFamily: "Outfit_700Bold",
    fontSize: 24,
    color: Colors.text,
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  filterButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  filterButtonActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent,
  },
  filterButtonText: {
    fontFamily: "Outfit_600SemiBold",
    color: Colors.textSecondary,
    fontSize: 14,
  },
  filterButtonTextActive: {
    color: Colors.accent,
  },
  centerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.textSecondary,
    fontFamily: "Outfit_400Regular",
    fontSize: 15,
  },
  emptyTitle: {
    marginTop: 14,
    color: Colors.text,
    fontFamily: "Outfit_700Bold",
    fontSize: 20,
  },
  emptyText: {
    marginTop: 8,
    color: Colors.textSecondary,
    fontFamily: "Outfit_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  scoreCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 18,
    padding: 16,
  },
  rankWrap: {
    width: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 18,
    color: Colors.gold,
  },
  scoreInfo: {
    flex: 1,
  },
  username: {
    fontFamily: "Outfit_700Bold",
    fontSize: 16,
    color: Colors.text,
    marginBottom: 4,
  },
  scoreMeta: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  badge: {
    backgroundColor: Colors.accentDim,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    fontFamily: "Outfit_600SemiBold",
    color: Colors.accent,
    fontSize: 12,
    textTransform: "capitalize",
  },
});