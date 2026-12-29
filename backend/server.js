require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const { notFound, errorHandler } = require("./utils/errorHandler");
const { disconnectDB } = require("./config/db");

const app = express();

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

function createRateLimiter({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || "unknown";
    const entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please wait a moment and try again.",
      });
    }
    return next();
  };
}

app.use("/api/auth", createRateLimiter({ windowMs: 15 * 60 * 1000, max: 60 }));
app.use("/api/ai", createRateLimiter({ windowMs: 5 * 60 * 1000, max: 40 }));

app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

async function connectDatabase() {
  try {
    const dbModule = require("./config/db");
    const connectDB =
      dbModule.connectDB ||
      dbModule.default ||
      (typeof dbModule === "function" ? dbModule : null);

    if (typeof connectDB === "function") {
      await connectDB();
    } else {
      console.warn(
        "[database] config/db.js does not export a connectDB function"
      );
    }
  } catch (error) {
    console.error(`[database] Connection failed: ${error.message}`);

    if (process.env.MONGO_URI) {
      throw error;
    }

    console.warn("[database] Continuing without a database connection");
  }
}

const routeModules = [
  ["/api/auth", "./routes/authRoutes", "authentication"],
  ["/api/crops", "./routes/cropRoutes", "crops"],
  ["/api/plants", "./routes/plantRoutes", "plants"],
  ["/api/soil", "./routes/soilRoutes", "soil"],
  ["/api/tasks", "./routes/taskRoutes", "tasks"],
  ["/api/harvest", "./routes/harvestRoutes", "harvest"],
  ["/api/weather", "./routes/weatherRoutes", "weather"],
  ["/api/ai", "./routes/aiRoutes", "AI"],
];

for (const [basePath, modulePath, name] of routeModules) {
  try {
    const routeModule = require(modulePath);
    const router =
      routeModule.default ||
      (typeof routeModule === "function" ? routeModule : routeModule);

    if (
      router &&
      (typeof router === "function" ||
        typeof router.handle === "function")
    ) {
      app.use(basePath, router);
    } else {
      console.warn(`[routes] ${name} routes are empty or not exported`);
    }
  } catch (error) {
    console.error(`[routes] Could not load ${name} routes: ${error.message}`);
  }
}

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

const frontendPath = path.resolve(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

app.get("/", (_req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.use("/api", notFound);
app.use(errorHandler);

let server;

async function startServer() {
  try {
    await connectDatabase();

    server = app.listen(PORT, () => {
      console.log(
        `FarmIQ server running on http://localhost:${PORT} (${NODE_ENV})`
      );
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `[server] Port ${PORT} is already in use. Stop the other process or set a different PORT in backend/.env.`
        );
      } else {
        console.error(`[server] Server error: ${error.message}`);
      }
      process.exitCode = 1;
    });

    return server;
  } catch (error) {
    console.error(
      `[server] Failed to start: ${error.message}`
    );
    process.exitCode = 1;
  }
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Closing FarmIQ server...`);

  if (!server) {
    await disconnectDB().catch(() => {});
    process.exit(0);
  }

  server.close(async () => {
    await disconnectDB().catch((error) =>
      console.error(`Database shutdown error: ${error.message}`)
    );
    console.log("FarmIQ server stopped");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forced server shutdown");
    process.exit(1);
  }, 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.app = app;
module.exports.startServer = startServer;