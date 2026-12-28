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
    throw new AppError(400, "Insufficient available seats for this event");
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

const cancelUserOwnedBooking = async (
  bookingId: number,
  loggedinUserId: number,
) => {
  const { event_id, attendee_id, tickets_booked, status } =
    await bookingRepository.getBooking(bookingId);

  if (attendee_id !== loggedinUserId) {
    throw new AppError(403, "booking belongs to another user");
  }

  if (status === "cancelled") {
    throw new AppError(409, "already cancelled");
  }

  const { date, available_seats } = await bookingRepository.getEvent(event_id);

  const eventDate = new Date(date);
  const todayDate = new Date();

  if (todayDate > eventDate) {
    throw new AppError(400, "event already passed");
  }

  const availableSeats = available_seats + tickets_booked;

  // TODO: In future I will add rollback and locking feature
  const cancelledBooking = await bookingRepository.bookingCancelled(bookingId);
  await bookingRepository.updateAvailableEventSeat(event_id, availableSeats);
  return cancelledBooking;
};

export const bookingService = {
  makeNewBooking,
  getUserOwnedBookings,
  cancelUserOwnedBooking,
};
