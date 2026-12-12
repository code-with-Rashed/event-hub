import type { Request, Response } from "express";
import AppError from "../../utils/AppError";
import successResponse from "../../utils/AppResponse";
import { validateLoginInput, validateSignupInput } from "./validateAuthInput";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body;

  const { success, errors } = validateSignupInput({
    name,
    email,
    password,
    role,
  });

  if (!success) {
    throw new AppError(400, "validation failure", errors);
  }

  const signupUser = await authService.signupUser({
    name,
    email,
    password,
    role,
  });
  successResponse(res, 201, "User registered successfully", signupUser);
};

const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const { success, errors } = validateLoginInput({ email, password });

  if (!success) {
    throw new AppError(400, "validation failure", errors);
  }

  const loginUser = await authService.loginUser({ email, password });

  successResponse(res, 200, "Login successful", loginUser);
};

export const authController = {
  signup,
  login,
};
