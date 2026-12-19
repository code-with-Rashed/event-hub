import type { Request, Response } from "express";
import {
  validateEventId,
  validateEventInput,
  validateOptionalEventInput,
} from "./validate.event.input";
import AppError from "../../utils/AppError";
import successResponse from "../../utils/AppResponse";
import { eventService } from "./event.service";
import type { JwtPayload } from "jsonwebtoken";
import type { IEvent, IOptionalEvent } from "./event.interface";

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

const editEvent = async (req: Request, res: Response) => {
  // verify event id type with zod
  const { id } = req.params;
  const { success, data, errors } = validateEventId(id);

  if (!success) {
    throw new AppError(400, "invalid id", errors);
  }
  const { id: eventId } = data;

  // sanitize optional event body data type and ensure at least one field exists.
  const {
    success: validationSuccess,
    data: validateData,
    errors: validationErrors,
  } = validateOptionalEventInput(req.body);

  if (!validationSuccess) {
    throw new AppError(400, "validation failure", validationErrors);
  }

  const { id: loggedInUserId } = req.user as JwtPayload;

  const updateEvent = await eventService.editEvent(
    eventId,
    loggedInUserId,
    validateData as IOptionalEvent,
  );

  successResponse(res, 200, "Event updated successfully", updateEvent);
};

const deleteEvent = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { success, data, errors } = validateEventId(id);

  if (!success) {
    throw new AppError(400, "invalid id", errors);
  }
  const { id: eventId } = data;
  const { id: loggedinUserId } = req.user as JwtPayload;

  await eventService.deleteEvent(eventId, loggedinUserId);
  successResponse(res, 200, "Event deleted successfully", null);
};

export const eventController = {
  createEvent,
  getEvents,
  getEvent,
  editEvent,
  deleteEvent,
};
