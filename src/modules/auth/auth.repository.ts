import { db } from "../../config/db";
import type { ISignupPayload } from "./auth.interface";

const findUserByEmail = async (email: string) => {
  const query = await db.query(
    `SELECT * FROM users WHERE email = $1 LIMIT 1;`,
    [email],
  );
  return query.rows[0];
};

const insertUser = async (userData: ISignupPayload) => {
  const { name, email, password, role } = userData;
  const query = await db.query(
    `
    INSERT INTO users (name, email, password, role) values ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *;
  `,
    [name, email, password, role],
  );
  delete query.rows[0].password; // Remove password from the returned user object for security reasons
  return query.rows[0];
};

export const authRepository = {
  insertUser,
  findUserByEmail,
};
