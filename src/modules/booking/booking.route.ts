import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";

const route = Router();

route.post("/", auth("attendee", "organizer"), bookingController.createBooking);
route.get("/", auth("attendee", "organizer"), bookingController.getBookings);
route.patch("/:id/cancel", auth("attendee", "organizer"), bookingController.cancelBooking);

export const bookingRouter = route;
