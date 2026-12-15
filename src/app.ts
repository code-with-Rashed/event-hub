import express, { type Application } from "express";
import globalErrorHandler from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.route";
import { eventRouter } from "./modules/event/event.route";

const app: Application = express();

app.use(express.json());

// Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);

// Global Error Handler
app.use(globalErrorHandler);

export default app;
