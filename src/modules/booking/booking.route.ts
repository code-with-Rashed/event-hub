import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth";

const route = Router();

route.post("/", auth("attendee", "organizer"), bookingController.createBooking);

export const bookingRouter = route;
