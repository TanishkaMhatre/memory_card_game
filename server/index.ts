import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";
import { registerRoutes } from "./routes";
import { connectDB } from "./db";

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "Memory Match Mania backend is running",
  });
});

app.use((req, res, next) => {
  const start = Date.now();
  const requestPath = req.path;

  res.on("finish", () => {
    if (!requestPath.startsWith("/api")) return;
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${requestPath} ${res.statusCode} in ${duration}ms`,
    );
  });

  next();
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  const error = err as {
    status?: number;
    statusCode?: number;
    message?: string;
  };

  const status = error.status || error.statusCode || 500;
  const message = error.message || "Internal Server Error";

  console.error("Server error:", err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(status).json({ message });
});

(async () => {
  try {
    await connectDB();

    const server = await registerRoutes(app);

    const PORT = 3000;
    const HOST = "0.0.0.0";

    server.listen(PORT, HOST, () => {
      console.log(`Server running at http://${HOST}:${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server listen error:", error);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
})();