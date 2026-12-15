import type { IEventPayload } from "./event.interface";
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

export const eventService = {
  createNewEvent,
  getEvents,
  getEvent,
};
