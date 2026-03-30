import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Dimensions,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { GameCardItem } from "@/components/GameCard";
import { VictoryModal } from "@/components/VictoryModal";
import { removeUser, getUser } from "@/lib/auth";
import { saveScore } from "@/lib/api";
import {
  createGame,
  getDifficultyConfig,
  formatTime,
  saveBestScore,
  getBestScores,
  type Difficulty,
  type GameState,
  type BestScore,
} from "@/lib/game-logic";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const DIFFICULTIES: { key: Difficulty; label: string; icon: string }[] = [
  { key: "easy", label: "Easy", icon: "grid-outline" },
  { key: "medium", label: "Medium", icon: "apps-outline" },
  { key: "hard", label: "Hard", icon: "cube-outline" },
];

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;
  const topInset = Platform.OS === "web" ? webTopInset : insets.top;
  const bottomInset = Platform.OS === "web" ? webBottomInset : insets.bottom;

  const [showMenu, setShowMenu] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [game, setGame] = useState<GameState | null>(null);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bestScores, setBestScores] = useState<
    Record<Difficulty, BestScore | null>
  >({
    easy: null,
    medium: null,
    hard: null,
  });

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    getBestScores().then(setBestScores);
  }, []);

  useEffect(() => {
    if (game && !game.isComplete) {
      timerRef.current = setInterval(() => {
        setGame((prev) => {
          if (!prev || prev.isComplete) return prev;
          return { ...prev, elapsedTime: Date.now() - prev.startTime };
        });
      }, 100);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [game?.isComplete, game?.startTime]);

  const startGame = useCallback((diff: Difficulty) => {
    setDifficulty(diff);
    setGame(createGame(diff));
    setFlippedCards([]);
    setIsChecking(false);
    setShowMenu(false);
    setShowVictory(false);
    setIsNewBest(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      if (timerRef.current) clearInterval(timerRef.current);
      await removeUser();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      router.replace("/login" as any);
    } catch (error) {
      console.log("Logout error:", error);
      router.replace("/login" as any);
    }
  }, []);

  const handleCardPress = useCallback(
    (cardId: string) => {
      if (!game || isChecking || flippedCards.length >= 2) return;

      const card = game.cards.find((c) => c.id === cardId);
      if (!card || card.isFlipped || card.isMatched) return;

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const newCards = game.cards.map((c) =>
        c.id === cardId ? { ...c, isFlipped: true } : c,
      );
      const newFlipped = [...flippedCards, cardId];
      setFlippedCards(newFlipped);

      const newGame = { ...game, cards: newCards };

      if (newFlipped.length === 2) {
        const newMoves = game.moves + 1;
        newGame.moves = newMoves;
        setIsChecking(true);

        const first = newCards.find((c) => c.id === newFlipped[0])!;
        const second = newCards.find((c) => c.id === newFlipped[1])!;

        if (first.symbolIndex === second.symbolIndex) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

          const matchedCards = newCards.map((c) =>
            c.id === first.id || c.id === second.id
              ? { ...c, isMatched: true }
              : c,
          );

          const newMatchedPairs = game.matchedPairs + 1;
          const isComplete = newMatchedPairs === game.totalPairs;
          const elapsed = Date.now() - game.startTime;

          const updatedGame: GameState = {
            ...newGame,
            cards: matchedCards,
            matchedPairs: newMatchedPairs,
            isComplete,
            elapsedTime: elapsed,
          };

          setGame(updatedGame);
          setFlippedCards([]);
          setIsChecking(false);

          if (isComplete) {
            if (timerRef.current) clearInterval(timerRef.current);

            setTimeout(async () => {
              const isBest = await saveBestScore(difficulty, newMoves, elapsed);
              setIsNewBest(isBest);

              if (isBest) {
                const scores = await getBestScores();
                setBestScores(scores);
              }

              try {
                const currentUser = await getUser();

                if (currentUser) {
                  await saveScore({
                    username: currentUser.username,
                    difficulty,
                    moves: newMoves,
                    time: elapsed,
                  });
                  console.log("Score saved to leaderboard");
                }
              } catch (error) {
                console.log("Save score error:", error);
              }

              setShowVictory(true);
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
            }, 600);
          }
        } else {
          setTimeout(() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

            const resetCards = newCards.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, isFlipped: false }
                : c,
            );

            setGame({ ...newGame, cards: resetCards });
            setFlippedCards([]);
            setIsChecking(false);
          }, 800);
        }
      }

      setGame(newGame);
    },
    [game, isChecking, flippedCards, difficulty],
  );

  const { rows, cols } = getDifficultyConfig(difficulty);
  const gridPadding = 16;
  const cardGap = 8;
  const availableWidth = Math.min(SCREEN_WIDTH - gridPadding * 2, 420);
  const cardSize = Math.floor((availableWidth - cardGap * (cols + 1)) / cols);

  if (showMenu) {
    return (
      <View
        style={[
          styles.container,
          { paddingTop: topInset + 20, paddingBottom: bottomInset + 20 },
        ]}
      >
        <View style={styles.menuContent}>
          <View style={styles.menuHeader}>
            <View style={styles.logoContainer}>
              <View style={styles.logoIconWrap}>
                <Ionicons name="grid" size={32} color={Colors.accent} />
              </View>
            </View>

            <Text style={styles.menuTitle}>MemoryFlip</Text>
            <Text style={styles.menuSubtitle}>Match pairs to win</Text>
          </View>

          <View style={styles.difficultySection}>
            <Text style={styles.sectionLabel}>Select Difficulty</Text>

            {DIFFICULTIES.map((d) => {
              const best = bestScores[d.key];
              const config = getDifficultyConfig(d.key);

              return (
                <Pressable
                  key={d.key}
                  onPress={() => startGame(d.key)}
                  style={({ pressed }) => [
                    styles.difficultyCard,
                    {
                      opacity: pressed ? 0.85 : 1,
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    },
                  ]}
                >
                  <View style={styles.diffLeft}>
                    <View
                      style={[
                        styles.diffIcon,
                        {
                          backgroundColor:
                            d.key === "easy"
                              ? Colors.accentDim
                              : d.key === "medium"
                                ? Colors.goldDim
                                : Colors.coralDim,
                        },
                      ]}
                    >
                      <Ionicons
                        name={d.icon as any}
                        size={22}
                        color={
                          d.key === "easy"
                            ? Colors.accent
                            : d.key === "medium"
                              ? Colors.gold
                              : Colors.coral
                        }
                      />
                    </View>

                    <View>
                      <Text style={styles.diffLabel}>{d.label}</Text>
                      <Text style={styles.diffInfo}>
                        {config.rows} x {config.cols} grid
                      </Text>
                    </View>
                  </View>

                  <View style={styles.diffRight}>
                    {best ? (
                      <View style={styles.bestScoreSmall}>
                        <Ionicons name="trophy" size={12} color={Colors.gold} />
                        <Text style={styles.bestScoreText}>
                          {best.moves} moves
                        </Text>
                      </View>
                    ) : (
                      <Ionicons
                        name="chevron-forward"
                        size={20}
                        color={Colors.textMuted}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            setShowMenu(true);
            if (timerRef.current) clearInterval(timerRef.current);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          style={({ pressed }) => [
            styles.backButton,
            { opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </Pressable>

        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Ionicons name="swap-horizontal" size={16} color={Colors.accent} />
            <Text style={styles.statChipText}>{game?.moves ?? 0}</Text>
          </View>

          <View style={styles.statChip}>
            <Ionicons name="time" size={16} color={Colors.coral} />
            <Text style={styles.statChipText}>
              {formatTime(game?.elapsedTime ?? 0)}
            </Text>
          </View>

          <View style={styles.statChip}>
            <Ionicons
              name="checkmark-circle"
              size={16}
              color={Colors.success}
            />
            <Text style={styles.statChipText}>
              {game?.matchedPairs ?? 0}/{game?.totalPairs ?? 0}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => {
              startGame(difficulty);
            }}
            style={({ pressed }) => [
              styles.resetButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons name="refresh" size={22} color={Colors.text} />
          </Pressable>

          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Ionicons name="log-out-outline" size={22} color={Colors.coral} />
          </Pressable>
        </View>
      </View>

      <View style={styles.progressBarContainer}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${((game?.matchedPairs ?? 0) / (game?.totalPairs ?? 1)) * 100}%`,
            },
          ]}
        />
      </View>

      <View style={[styles.gridContainer, { paddingBottom: bottomInset + 20 }]}>
        <View style={styles.grid}>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {game?.cards
                .slice(rowIndex * cols, (rowIndex + 1) * cols)
                .map((card) => (
                  <GameCardItem
                    key={card.id}
                    card={card}
                    onPress={handleCardPress}
                    size={cardSize}
                    disabled={isChecking}
                  />
                ))}
            </View>
          ))}
        </View>
      </View>

      <VictoryModal
        visible={showVictory}
        moves={game?.moves ?? 0}
        time={game?.elapsedTime ?? 0}
        difficulty={difficulty}
        isNewBest={isNewBest}
        onPlayAgain={() => startGame(difficulty)}
        onChangeDifficulty={() => {
          setShowVictory(false);
          setShowMenu(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  menuContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  menuHeader: {
    alignItems: "center",
    marginBottom: 48,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: Colors.accentDim,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 229, 195, 0.2)",
  },
  menuTitle: {
    fontFamily: "Outfit_800ExtraBold",
    fontSize: 38,
    color: Colors.text,
    marginBottom: 6,
  },
  menuSubtitle: {
    fontFamily: "Outfit_400Regular",
    fontSize: 16,
    color: Colors.textSecondary,
  },
  difficultySection: {
    gap: 12,
  },
  sectionLabel: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 4,
    marginLeft: 4,
  },
  difficultyCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  diffLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  diffIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  diffLabel: {
    fontFamily: "Outfit_700Bold",
    fontSize: 17,
    color: Colors.text,
  },
  diffInfo: {
    fontFamily: "Outfit_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  diffRight: {
    alignItems: "flex-end",
  },
  bestScoreSmall: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.goldDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bestScoreText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 12,
    color: Colors.gold,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    flexDirection: "row",
    gap: 6,
    flex: 1,
    justifyContent: "center",
    marginHorizontal: 8,
  },
  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statChipText: {
    fontFamily: "Outfit_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  resetButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  progressBarContainer: {
    height: 3,
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  gridContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  grid: {
    gap: 0,
  },
  gridRow: {
    flexDirection: "row",
  },
});