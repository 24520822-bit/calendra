import type { Server } from "node:http";

import app from "./app";

import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { APP_NAME } from "./constants/app.constants";

let server: Server | undefined;
let isShuttingDown = false;

async function bootstrap() {
  try {
    await prisma.$connect();

    console.log("Database connected successfully");

    server = app.listen(env.PORT, () => {
      console.log("-----------------------------------");
      console.log(`${APP_NAME} is running`);
      console.log(`Environment: ${env.NODE_ENV}`);
      console.log(`Server: http://localhost:${env.PORT}`);
      console.log(`Health: http://localhost:${env.PORT}/health`);
      console.log(`Swagger: http://localhost:${env.PORT}/api-docs`);
      console.log("-----------------------------------");
    });

    server.on("error", () => {
      console.error("HTTP server failed");
      void shutdown("SERVER_ERROR", 1);
    });
  } catch {
    console.error("Failed to initialize application");

    await prisma.$disconnect();

    process.exit(1);
  }
}

async function shutdown(signal: string, exitCode = 0) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down...`);

  try {
    if (server?.listening) {
      const activeServer = server;

      await new Promise<void>((resolve, reject) => {
        activeServer.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });
    }

    await prisma.$disconnect();

    console.log("Database disconnected");
    console.log("Server stopped");

    process.exit(exitCode);
  } catch {
    console.error("Application shutdown failed");

    process.exit(1);
  }
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

void bootstrap();
