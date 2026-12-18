import z from "zod";
import type { IEvent, IOptionalEvent } from "./event.interface";
import validate from "../../utils/validate";

export const validateEventInput = (
  event: IEvent,
): { success: boolean; data: z.infer<typeof event>; errors: object } => {
  return validate(
    z.object({
      title: z.string().trim().min(1).max(255),
      description: z.string().min(1),
      category: z.string().trim().min(1).max(255),
      date: z.iso.datetime(),
      location: z.string().trim().min(1).max(255),
      total_seats: z.number().min(1),
      price: z.number(),
    }),
    event,
  );
};

export const validateEventId = (
  id: any,
): { success: boolean; data: z.infer<typeof id>; errors: object } => {
  return validate(z.object({ id: z.coerce.number().positive() }), { id });
};

export const validateOptionalEventInput = (
  event: IOptionalEvent,
): { success: boolean; data: z.infer<typeof event>; errors: object } => {
  return validate(
    z
      .object({
        title: z.string().trim().min(1).max(255).optional(),
        description: z.string().min(1).optional(),
        category: z.string().trim().min(1).max(255).optional(),
        date: z.iso.datetime().optional(),
        location: z.string().trim().min(1).max(255).optional(),
        total_seats: z.number().min(1).optional(),
        price: z.number().optional(),
      })
      .refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
          message: "At least one field is required",
        },
      ),
    event,
  );
};
