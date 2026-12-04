import "dotenv/config";
import app from "./app";
import { prisma } from "./lib/prisma";
import { validateRuntimeEnv } from "./lib/env";
import { disconnectRedis, initRedis } from "./lib/redis";

const PORT = Number(process.env.PORT || 3001);

validateRuntimeEnv();
void initRedis();

const server = app.listen(PORT, () => {
  console.log(`LoopForge AI API server running on port ${PORT}`);
});

let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`Received ${signal}. Starting graceful shutdown...`);

  const forceExitTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out; forcing exit.");
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  server.close(async (closeErr) => {
    if (closeErr) {
      console.error("Error closing HTTP server:", closeErr);
    }
    try {
      await disconnectRedis();
      await prisma.$disconnect();
      console.log("Database and Redis connections closed.");
      process.exit(closeErr ? 1 : 0);
    } catch (dbErr) {
      console.error("Error disconnecting services:", dbErr);
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

export default app;
