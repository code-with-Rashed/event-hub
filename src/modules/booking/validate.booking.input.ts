import validate from "../../utils/validate";
import type { IBooking } from "./booking.interface";
import z from "zod";

export const validateBookingInput = (
  booking: IBooking,
): { success: boolean; data: z.infer<typeof booking>; errors: object } => {
  return validate(
    z.object({
      event_id: z.number(),
      tickets_booked: z.number().min(1),
    }),
    booking,
  );
};

export const validateBookingId = (
  id: any,
): { success: boolean; data: z.infer<typeof id>; errors: object } => {
  return validate(z.object({ id: z.coerce.number().positive() }), { id });
};