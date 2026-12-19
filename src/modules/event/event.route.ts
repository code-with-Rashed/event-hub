import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";

const route = Router();

route.post("/", auth("organizer"), eventController.createEvent);
route.get("/", eventController.getEvents);
route.get("/:id", eventController.getEvent);
route.patch("/:id", auth("organizer"), eventController.editEvent);
route.delete("/:id", auth("organizer"), eventController.deleteEvent);

export const eventRouter = route;
