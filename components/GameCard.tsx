import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
  Easing,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { getSymbol, type GameCard as GameCardType } from "@/lib/game-logic";
import Colors from "@/constants/colors";

interface GameCardProps {
  card: GameCardType;
  onPress: (id: string) => void;
  size: number;
  disabled: boolean;
}

export function GameCardItem({ card, onPress, size, disabled }: GameCardProps) {
  const flipProgress = useSharedValue(0);
  const matchScale = useSharedValue(1);

  const isRevealed = card.isFlipped || card.isMatched;

  useEffect(() => {
    flipProgress.value = withTiming(isRevealed ? 1 : 0, {
      duration: 350,
      easing: Easing.out(Easing.cubic),
    });
  }, [isRevealed]);

  useEffect(() => {
    if (card.isMatched) {
      matchScale.value = withSpring(1.08, { damping: 8, stiffness: 200 }, () => {
        matchScale.value = withSpring(1, { damping: 12 });
      });
    }
  }, [card.isMatched]);

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipProgress.value, [0, 1], [0, 180]);
    return {
      transform: [
        { perspective: 800 },
        { rotateY: `${rotateY}deg` },
        { scale: matchScale.value },
      ],
      backfaceVisibility: "hidden" as const,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(flipProgress.value, [0, 1], [180, 360]);
    return {
      transform: [
        { perspective: 800 },
        { rotateY: `${rotateY}deg` },
        { scale: matchScale.value },
      ],
      backfaceVisibility: "hidden" as const,
    };
  });

  const symbol = getSymbol(card.symbolIndex);
  const iconSize = Math.max(size * 0.4, 20);

  return (
    <Pressable
      onPress={() => !disabled && !isRevealed && onPress(card.id)}
      style={{ width: size, height: size, margin: 4 }}
      testID={`card-${card.id}`}
    >
      <Animated.View style={[styles.cardFace, styles.cardFront, { width: size, height: size }, frontStyle]}>
        <View style={styles.cardPattern}>
          <Ionicons name="help" size={iconSize * 0.7} color={Colors.textMuted} />
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.cardFace,
          styles.cardBack,
          {
            width: size,
            height: size,
            borderColor: card.isMatched ? symbol.color : "rgba(255,255,255,0.1)",
            shadowColor: card.isMatched ? symbol.color : "transparent",
            shadowOpacity: card.isMatched ? 0.6 : 0,
          },
          backStyle,
        ]}
      >
        <View style={[styles.iconGlow, { backgroundColor: symbol.color + "20" }]}>
          <Ionicons name={symbol.icon as any} size={iconSize} color={symbol.color} />
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardFace: {
    position: "absolute",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardFront: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardBack: {
    backgroundColor: Colors.surfaceLight,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    elevation: 4,
  },
  cardPattern: {
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.5,
  },
  iconGlow: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
});
