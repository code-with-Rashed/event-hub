import type { Request, Response } from "express";
import {
  validateBookingId,
  validateBookingInput,
} from "./validate.booking.input";
import AppError from "../../utils/AppError";
import { bookingService } from "./booking.service";
import type { IBooking } from "./booking.interface";
import successResponse from "../../utils/AppResponse";
import type { JwtPayload } from "jsonwebtoken";

const createBooking = async (req: Request, res: Response) => {
  const { success, data, errors } = validateBookingInput(req.body);
  if (!success) {
    throw new AppError(400, "validation failure", errors);
  }
  const { id: loggedinUserId } = req.user as JwtPayload;

  const booking = await bookingService.makeNewBooking(
    data as IBooking,
    loggedinUserId,
  );

  successResponse(res, 201, "Tickets booked successfully", booking);
};

const getBookings = async (req: Request, res: Response) => {
  const { id } = req.user as JwtPayload;
  const usersBooking = await bookingService.getUserOwnedBookings(id);
  successResponse(res, 200, "Bookings retrieved successfully", usersBooking);
};

const cancelBooking = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { success, data, errors } = validateBookingId(id);

  if (!success) {
    throw new AppError(400, "invalid id", errors);
  }
  const { id: bookingId } = data;
  const { id: loggedinUserId } = req.user as JwtPayload;

  const cancelledBookingResponse = await bookingService.cancelUserOwnedBooking(
    bookingId,
    loggedinUserId,
  );

  successResponse(
    res,
    200,
    "Booking cancelled successfully",
    cancelledBookingResponse,
  );
};

export const bookingController = {
  createBooking,
  getBookings,
  cancelBooking,
};
