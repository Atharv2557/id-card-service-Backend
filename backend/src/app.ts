import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";

import indexRoutes from "./routes";

import { generalRateLimiter } from "./middlewares/rateLimiter.middleware";
import errorHandler from "./middlewares/error.middleware";

dotenv.config();

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiter
app.use(generalRateLimiter);

app.use(
    "/uploads",
    express.static(path.join(process.cwd(), "src/uploads"))
);

// Global API Routes
app.use("/api", indexRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;