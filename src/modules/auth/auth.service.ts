import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { ILoginPayload, ISignupPayload } from "./auth.interface";
import { authRepository } from "./auth.repository";
import AppError from "../../utils/AppError";
import config from "../../config/env";

const signupUser = async (payload: ISignupPayload) => {
  const checkIsUserExist = await authRepository.findUserByEmail(payload.email);
  if (checkIsUserExist) {
    throw new AppError(409, "email already registered");
  }
  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const userData = { ...payload, password: hashedPassword };
  const createdUser = await authRepository.insertUser(userData);
  return createdUser;
};

const loginUser = async (payload: ILoginPayload) => {
  const user = await authRepository.findUserByEmail(payload.email);

  if (!user) {
    throw new AppError(401, "invalid email or password");
  }
  const isPasswordValid = await bcrypt.compare(payload.password, user.password);

  if (!isPasswordValid) {
    throw new AppError(401, "invalid email or password");
  }

  const { id, name, email, role } = user;
  
  const token = jwt.sign({ id, role }, config.jwtSecret, {
    expiresIn: config.jwtExpirayTime as NonNullable<SignOptions["expiresIn"]>,
  });

  return { token, user: { id, name, email, role } };
};
export const authService = {
  signupUser,
  loginUser,
};
