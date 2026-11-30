import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";

import { env } from "./config/env";
import { swaggerDocument } from "./config/swagger";
import { API_PREFIX } from "./constants/app.constants";

import apiRoutes from "./routes";
import healthRoutes from "./routes/health.routes";

import { notFoundMiddleware } from "./middlewares/not-found.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";

const app = express();

app.disable("x-powered-by");

// Security
app.use(helmet());

// Cross-origin requests
app.use(
  cors({
    origin: env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Request body parser
app.use(
  express.json({
    limit: "100kb",
  }),
);

// Development logging
if (env.NODE_ENV === "development") {
  app.use(morgan(":method :status :response-time ms"));
}

// Health check
app.use("/health", healthRoutes);

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Main API
app.use(API_PREFIX, apiRoutes);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
