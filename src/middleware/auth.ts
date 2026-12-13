import jwt, { type JwtPayload } from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";
import config from "../config/env";
import { db } from "../config/db";
import type { Role } from "../types/role";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authorizationToken = req.headers.authorization;
    let token: string = "";

    if (!authorizationToken) {
      throw new AppError(401, "missing token");
    }

    if (authorizationToken.startsWith("Bearer")) {
      token = authorizationToken.split(" ")[1] as string;
    } else {
      token = authorizationToken;
    }

    try {
      const decode = jwt.verify(token, config.jwtSecret) as JwtPayload;

      const getUser = await db.query(`SELECT * FROM users WHERE id = $1`, [
        decode.id,
      ]);
      if (getUser.rowCount === 0) {
        throw new AppError(401, "invalid token");
      }

      if (roles.length && !roles.includes(getUser.rows[0].role)) {
        throw new AppError(403, "caller is not an " + roles);
      }

      req.user = decode;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AppError(401, error.message);
      }
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AppError(401, error.message);
      }
      if (error instanceof AppError) {
        throw new AppError(error.statusCode, error.message);
      }
    }
    next();
  };
};

export default auth;
