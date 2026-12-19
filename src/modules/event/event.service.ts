import AppError from "../../utils/AppError";
import type {
  IEventPayload,
  IOptionalEvent,
  IOptionalEventPayload,
} from "./event.interface";
import { eventRepository } from "./event.repository";

const createNewEvent = async (payload: IEventPayload) => {
  return eventRepository.insertEvent(payload);
};

const getEvents = async (search: any) => {
  if (search) {
    return eventRepository.getSearchedEvents(search);
  }
  return eventRepository.getAllEvents();
};

const getEvent = async (id: number) => {
  return eventRepository.getEvent(id);
};

const editEvent = async (
  eventId: number,
  loggedInUserId: number,
  eventOptionalPayload: IOptionalEvent,
) => {
  const eventPayload: IOptionalEventPayload = {
    ...eventOptionalPayload,
    organizer_id: loggedInUserId,
  };

  let availableSeat: number;

  // check event exist ? then get response
  const event = await eventRepository.fetchEvent(eventId);

  // check event ownership before update the event
  if (loggedInUserId !== event.organizer_id) {
    throw new AppError(403, "not the owner");
  }

  // adjust total and available event seats
  if (eventOptionalPayload.total_seats) {
    availableSeat = eventOptionalPayload.total_seats;

    // get specific total number of confirmed event booking
    const totalBookedEvent =
      await eventRepository.getTotalConfirmedEventBooking(eventId);

    // check the event have any confirmed booking ?
    if (totalBookedEvent) {
      // ensure event new total seat number aren't below to the confirmed event booked number
      if (eventOptionalPayload.total_seats < totalBookedEvent) {
        throw new AppError(400, "total_seats below tickets sold");
      }
      // finally adjust available seat
      availableSeat = eventOptionalPayload.total_seats - totalBookedEvent;
    }
    eventPayload.available_seats = availableSeat;
  }
  const responseUpdatedEvent = await eventRepository.updateEvent(
    eventId,
    eventPayload,
  );
  return responseUpdatedEvent;
};

const deleteEvent = async (eventId: number, organizerId: number) => {
  // check event exist ? then get response
  const { organizer_id } = await eventRepository.fetchEvent(eventId);
  // check event ownership before delete the event
  if (organizer_id !== organizerId) {
    throw new AppError(401, "not the owner");
  }

  // get specific total number of confirmed event booking
  const totalBookedEvent =
    await eventRepository.getTotalConfirmedEventBooking(eventId);

  // check event have any confirmed booking
  if (totalBookedEvent) {
    throw new AppError(400, "event has confirmed bookings");
  }

  await eventRepository.deleteEvent(eventId);
};

export const eventService = {
  createNewEvent,
  getEvents,
  getEvent,
  editEvent,
  deleteEvent,
};
