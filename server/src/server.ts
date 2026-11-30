import app from "./app";

import { env } from "./config/env";
import { APP_NAME } from "./constants/app.constants";

const server = app.listen(env.PORT, () => {
  console.log("-----------------------------------");
  console.log(`${APP_NAME} is running`);
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Server: http://localhost:${env.PORT}`);
  console.log(`Health: http://localhost:${env.PORT}/health`);
  console.log(`Swagger: http://localhost:${env.PORT}/api-docs`);
  console.log("-----------------------------------");
});

function shutdown(signal: string) {
  console.log(`${signal} received. Shutting down...`);

  server.close((error) => {
    if (error) {
      console.error("Server shutdown failed");
      process.exit(1);
    }

    console.log("Server stopped");
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
