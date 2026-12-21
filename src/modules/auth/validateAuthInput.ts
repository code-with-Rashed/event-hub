import z from "zod";
import type { ISignupPayload, ILoginPayload } from "./auth.interface";
import validate from "../../utils/validate";

// validate signup input with zod
export const validateSignupInput = (
  payload: ISignupPayload,
): { success: boolean; data: z.infer<typeof payload>; errors: object } => {
  return validate(
    z.object({
      name: z.string().trim().min(1),
      email: z.email().trim(),
      password: z.string().trim().min(1),
      role: z.enum(["attendee", "organizer"]).optional(),
    }),
    payload,
  );
};

// validate login input with zod
export const validateLoginInput = (
  payload: ILoginPayload,
): { success: boolean; data: z.infer<typeof payload>; errors: object } => {
  return validate(
    z.object({
      email: z.email().trim(),
      password: z.string().trim().min(1),
    }),
    payload,
  );
};
