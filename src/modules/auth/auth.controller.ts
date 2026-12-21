import type { Request, Response } from "express";
import AppError from "../../utils/AppError";
import successResponse from "../../utils/AppResponse";
import { validateLoginInput, validateSignupInput } from "./validateAuthInput";
import { authService } from "./auth.service";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";

const signup = async (req: Request, res: Response) => {
  const { success, data, errors } = validateSignupInput(req.body);
  if (!success) {
    throw new AppError(400, "validation failure", errors);
  }

  const signupUser = await authService.signupUser(data as ISignupPayload);
  successResponse(res, 201, "User registered successfully", signupUser);
};

const login = async (req: Request, res: Response) => {
  const { success, data, errors } = validateLoginInput(req.body);

  if (!success) {
    throw new AppError(400, "validation failure", errors);
  }

  const loginUser = await authService.loginUser(data as ILoginPayload);

  successResponse(res, 200, "Login successful", loginUser);
};

export const authController = {
  signup,
  login,
};
