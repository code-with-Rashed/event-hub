import type { Request, Response, NextFunction } from "express";
import type AppError from "../utils/AppError";

const globalErrorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errorResponse = {
    success: err.success || false,
    message: err.message || "Internal Server Error",
    ...(err.errors ? { errors: err.errors } : {}),
  };
  res.status(err.statusCode || 500).json(errorResponse);
  next();
};

export default globalErrorHandler;
