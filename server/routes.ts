import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { z } from "zod";
import { hashPassword, comparePassword } from "./auth";
import { User } from "./models/User";
import { Score } from "./models/Score";

const authSchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

const scoreSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  moves: z.number().int().min(0, "Moves must be a positive number"),
  time: z.number().min(0, "Time must be a positive number"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/health", async (_req: Request, res: Response) => {
    res.json({ ok: true, message: "Server is running" });
  });

  app.post("/api/register", async (req: Request, res: Response) => {
    try {
      const parsed = authSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.issues[0]?.message || "Invalid input",
        });
      }

      const { username, password } = parsed.data;

      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(409).json({
          message: "Username already exists",
        });
      }

      const hashedPassword = await hashPassword(password);

      const user = await User.create({
        username,
        password: hashedPassword,
      });

      return res.status(201).json({
        message: "Registration successful",
        user: {
          id: String(user._id),
          username: user.username,
        },
      });
    } catch (error) {
      console.error("Register error:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  });

  app.post("/api/login", async (req: Request, res: Response) => {
    try {
      const parsed = authSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.issues[0]?.message || "Invalid input",
        });
      }

      const { username, password } = parsed.data;

      const user = await User.findOne({ username });
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      const isMatch = await comparePassword(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      return res.json({
        message: "Login successful",
        user: {
          id: String(user._id),
          username: user.username,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  });

  app.post("/api/scores", async (req: Request, res: Response) => {
    try {
      const parsed = scoreSchema.safeParse(req.body);

      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.issues[0]?.message || "Invalid score input",
        });
      }

      const { username, difficulty, moves, time } = parsed.data;

      const score = await Score.create({
        username,
        difficulty,
        moves,
        time,
      });

      return res.status(201).json({
        message: "Score saved successfully",
        score,
      });
    } catch (error) {
      console.error("Save score error:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  });

  app.get("/api/leaderboard", async (req: Request, res: Response) => {
    try {
      const difficulty = req.query.difficulty as string | undefined;

      const filter =
        difficulty && ["easy", "medium", "hard"].includes(difficulty)
          ? { difficulty }
          : {};

      const scores = await Score.find(filter)
        .sort({ moves: 1, time: 1, createdAt: 1 })
        .limit(10)
        .select("username difficulty moves time createdAt");

      return res.json(scores);
    } catch (error) {
      console.error("Leaderboard error:", error);
      return res.status(500).json({ message: "Something went wrong" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}