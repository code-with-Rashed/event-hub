import AppError from "../../utils/AppError";
import type { IBooking, IBookingPayload } from "./booking.interface";
import { bookingRepository } from "./booking.repository";

const makeNewBooking = async (booking: IBooking, loggedInUserId: number) => {
  const { event_id, tickets_booked } = booking;

  const event = await bookingRepository.getEvent(booking.event_id);
  const { organizer_id, date, available_seats, price } = event;

  if (loggedInUserId === organizer_id) {
    throw new AppError(403, "organizers cannot book their own events");
  }

  const eventDate = new Date(date);
  const todayDate = new Date();

  if (todayDate > eventDate) {
    throw new AppError(400, "event already passed");
  }

  if (!(available_seats >= tickets_booked)) {
    throw new AppError(400, "insufficient seats");
  }

  const remainingAvailableSeats = available_seats - tickets_booked;

  const bookingPayload: IBookingPayload = {
    event_id,
    attendee_id: loggedInUserId,
    tickets_booked: tickets_booked,
    total_price: price * tickets_booked,
  };

  // TODO: In future I will add rollback and locking feature
  // update avail able event seat
  await bookingRepository.updateAvailableEventSeat(
    event_id,
    remainingAvailableSeats,
  );

  const makeBooking = await bookingRepository.insertBooking(bookingPayload);

  return makeBooking;
};

const getUserOwnedBookings = async (userId: number) => {
  const usersBookings = await bookingRepository.fetchUserBookings(userId);
  return usersBookings;
};

export const bookingService = {
  makeNewBooking,
  getUserOwnedBookings,
};
