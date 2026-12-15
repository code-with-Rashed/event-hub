import type { Request, Response } from "express";
import { validateEventId, validateEventInput } from "./validate.event.input";
import AppError from "../../utils/AppError";
import successResponse from "../../utils/AppResponse";
import { eventService } from "./event.service";
import type { JwtPayload } from "jsonwebtoken";
import type { IEvent } from "./event.interface";

const createEvent = async (req: Request, res: Response) => {
  const { success, data, errors } = validateEventInput(req.body);

  if (!success) {
    throw new AppError(400, "validation failure", errors);
  }

  const { title, description, category, date, location, total_seats, price } =
    data as IEvent;

  const { id: organizerId } = req.user as JwtPayload;

  const newEvent = await eventService.createNewEvent({
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats: total_seats,
    price,
    organizer_id: organizerId,
  });

  successResponse(res, 201, "Event created successfully", newEvent);
};

const getEvents = async (req: Request, res: Response) => {
  const { search } = req.query;
  const events = await eventService.getEvents(search);
  successResponse(res, 200, "Events retrieved successfully", events);
};

const getEvent = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { success, data, errors } = validateEventId(id);

  if (!success) {
    throw new AppError(400, "invalid id", errors);
  }
  const { id: eventId } = data;

  const event = await eventService.getEvent(eventId);

  successResponse(res, 200, "Event retrieved successfully", event);
};

export const eventController = {
  createEvent,
  getEvents,
  getEvent,
};
