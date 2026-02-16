import AsyncStorage from "@react-native-async-storage/async-storage";

export type Difficulty = "easy" | "medium" | "hard";

export interface CardSymbol {
  icon: string;
  family: "Ionicons" | "MaterialCommunityIcons" | "Feather";
  color: string;
}

const SYMBOLS: CardSymbol[] = [
  { icon: "diamond", family: "Ionicons", color: "#00E5C3" },
  { icon: "flame", family: "Ionicons", color: "#FF6B6B" },
  { icon: "star", family: "Ionicons", color: "#FFD93D" },
  { icon: "heart", family: "Ionicons", color: "#FF78C4" },
  { icon: "moon", family: "Ionicons", color: "#A78BFA" },
  { icon: "flash", family: "Ionicons", color: "#38BDF8" },
  { icon: "leaf", family: "Ionicons", color: "#4ADE80" },
  { icon: "rocket", family: "Ionicons", color: "#FB923C" },
  { icon: "musical-notes", family: "Ionicons", color: "#E879F9" },
  { icon: "snow", family: "Ionicons", color: "#67E8F9" },
];

export interface GameCard {
  id: string;
  symbolIndex: number;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface GameState {
  cards: GameCard[];
  moves: number;
  matchedPairs: number;
  totalPairs: number;
  isComplete: boolean;
  startTime: number;
  elapsedTime: number;
}

export interface BestScore {
  moves: number;
  time: number;
  date: string;
}

export function getDifficultyConfig(difficulty: Difficulty): { rows: number; cols: number } {
  switch (difficulty) {
    case "easy":
      return { rows: 3, cols: 4 };
    case "medium":
      return { rows: 4, cols: 4 };
    case "hard":
      return { rows: 4, cols: 5 };
  }
}

export function getSymbol(index: number): CardSymbol {
  return SYMBOLS[index % SYMBOLS.length];
}

export function createGame(difficulty: Difficulty): GameState {
  const { rows, cols } = getDifficultyConfig(difficulty);
  const totalCards = rows * cols;
  const totalPairs = totalCards / 2;

  const selectedSymbols: number[] = [];
  for (let i = 0; i < totalPairs; i++) {
    selectedSymbols.push(i);
  }

  const cardPairs: number[] = [...selectedSymbols, ...selectedSymbols];

  for (let i = cardPairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
  }

  const cards: GameCard[] = cardPairs.map((symbolIndex, index) => ({
    id: `card-${index}-${Date.now()}`,
    symbolIndex,
    isFlipped: false,
    isMatched: false,
  }));

  return {
    cards,
    moves: 0,
    matchedPairs: 0,
    totalPairs,
    isComplete: false,
    startTime: Date.now(),
    elapsedTime: 0,
  };
}

const BEST_SCORES_KEY = "memory_best_scores";

export async function getBestScores(): Promise<Record<Difficulty, BestScore | null>> {
  try {
    const data = await AsyncStorage.getItem(BEST_SCORES_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return { easy: null, medium: null, hard: null };
}

export async function saveBestScore(difficulty: Difficulty, moves: number, time: number): Promise<boolean> {
  const scores = await getBestScores();
  const current = scores[difficulty];

  if (!current || moves < current.moves || (moves === current.moves && time < current.time)) {
    scores[difficulty] = {
      moves,
      time,
      date: new Date().toISOString(),
    };
    await AsyncStorage.setItem(BEST_SCORES_KEY, JSON.stringify(scores));
    return true;
  }
  return false;
}

export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
