import React, { useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Modal, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { formatTime, type Difficulty } from "@/lib/game-logic";

interface VictoryModalProps {
  visible: boolean;
  moves: number;
  time: number;
  difficulty: Difficulty;
  isNewBest: boolean;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
}

function StarAnimation({ delay, index }: { delay: number; index: number }) {
  const scale = useSharedValue(0);
  const rotation = useSharedValue(-30);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withSpring(1, { damping: 6, stiffness: 120 })
    );
    rotation.value = withDelay(
      delay,
      withSequence(
        withTiming(15, { duration: 200 }),
        withSpring(0, { damping: 8 })
      )
    );
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
  }));

  const starColors = ["#FFD93D", "#FF6B6B", "#00E5C3"];

  return (
    <Animated.View style={animStyle}>
      <Ionicons name="star" size={36} color={starColors[index % 3]} />
    </Animated.View>
  );
}

export function VictoryModal({
  visible,
  moves,
  time,
  difficulty,
  isNewBest,
  onPlayAgain,
  onChangeDifficulty,
}: VictoryModalProps) {
  const contentScale = useSharedValue(0.8);
  const contentOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      contentScale.value = withSpring(1, { damping: 12, stiffness: 100 });
      contentOpacity.value = withTiming(1, { duration: 300 });
    } else {
      contentScale.value = 0.8;
      contentOpacity.value = 0;
    }
  }, [visible]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: contentScale.value }],
    opacity: contentOpacity.value,
  }));

  const diffLabel = difficulty === "easy" ? "Easy" : difficulty === "medium" ? "Medium" : "Hard";

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <Animated.View style={[styles.content, containerStyle]}>
          <View style={styles.starsRow}>
            <StarAnimation delay={200} index={0} />
            <StarAnimation delay={400} index={1} />
            <StarAnimation delay={600} index={2} />
          </View>

          <Text style={styles.title}>Completed!</Text>
          <Text style={styles.subtitle}>{diffLabel} Mode</Text>

          {isNewBest && (
            <View style={styles.newBestBadge}>
              <Ionicons name="trophy" size={16} color={Colors.gold} />
              <Text style={styles.newBestText}>New Best Score</Text>
            </View>
          )}

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="swap-horizontal" size={22} color={Colors.accent} />
              <Text style={styles.statValue}>{moves}</Text>
              <Text style={styles.statLabel}>Moves</Text>
            </View>
            <View style={[styles.statItem, styles.statDivider]}>
              <Ionicons name="time" size={22} color={Colors.coral} />
              <Text style={styles.statValue}>{formatTime(time)}</Text>
              <Text style={styles.statLabel}>Time</Text>
            </View>
          </View>

          <Pressable
            onPress={onPlayAgain}
            style={({ pressed }) => [styles.playButton, { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}
          >
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.playButtonText}>Play Again</Text>
          </Pressable>

          <Pressable
            onPress={onChangeDifficulty}
            style={({ pressed }) => [styles.secondaryButton, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={styles.secondaryButtonText}>Change Difficulty</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  content: {
    backgroundColor: Colors.surface,
    borderRadius: 28,
    padding: 32,
    alignItems: "center",
    width: "100%",
    maxWidth: 340,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  starsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 20,
  },
  title: {
    fontFamily: "Outfit_800ExtraBold",
    fontSize: 32,
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  newBestBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.goldDim,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  newBestText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: Colors.gold,
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: 28,
    width: "100%",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  statDivider: {
    borderLeftWidth: 1,
    borderLeftColor: Colors.border,
  },
  statValue: {
    fontFamily: "Outfit_700Bold",
    fontSize: 28,
    color: Colors.text,
  },
  statLabel: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  playButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.accent,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: "100%",
    marginBottom: 12,
  },
  playButtonText: {
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    color: "#fff",
  },
  secondaryButton: {
    paddingVertical: 10,
  },
  secondaryButtonText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
