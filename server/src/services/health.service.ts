import { APP_NAME, APP_VERSION } from "../constants/app.constants";

export function getHealthStatus() {
  return {
    service: APP_NAME,
    version: APP_VERSION,
    status: "healthy",
    timestamp: new Date().toISOString(),
  };
}
