import { db } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IBookingPayload } from "./booking.interface";

const getEvent = async (id: number) => {
  const query = await db.query(`SELECT * FROM events  WHERE id = $1`, [id]);
  if (query.rowCount === 0) {
    throw new AppError(404, "event not found");
  }
  return query.rows[0];
};

const updateAvailableEventSeat = async (
  eventId: number,
  availableSeats: number,
) => {
  const query = await db.query(
    `UPDATE events SET available_seats = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [availableSeats, eventId],
  );

  return query.rowCount;
};

const insertBooking = async (bookingPayload: IBookingPayload) => {
  const { event_id, attendee_id, tickets_booked, total_price } = bookingPayload;
  const query = await db.query(
    `INSERT INTO bookings (event_id,attendee_id,tickets_booked,total_price) VALUES ($1,$2,$3,$4) RETURNING *`,
    [event_id, attendee_id, tickets_booked, total_price],
  );
  return query.rows[0];
};

export const bookingRepository = {
  getEvent,
  updateAvailableEventSeat,
  insertBooking,
};
