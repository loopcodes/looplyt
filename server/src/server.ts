
import "dotenv/config";
import express from "express";
import cors from "cors";
import { analyzeRouter } from "./routes/analyze";
import { closeBrowserPool } from "./services/screenshotBrowserPool";

const app = express();

const PORT = process.env.PORT ? Number(process.env.PORT) : 5000;

// CORS config
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://looplyt.netlify.app",
    ],
    methods: ["GET", "POST"],
    credentials: true,
  })
);

app.use(express.json());

// Routes
app.use("/api/analyze", analyzeRouter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/", (_req, res) => {
  res.send("L∞plyt backend is running.");
});

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

let isShuttingDown = false;

async function shutdown(signal: string) {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`[Server] ${signal} received. Shutting down...`);

  server.close(async () => {
    await closeBrowserPool();
    console.log("[Server] Shutdown complete.");
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
