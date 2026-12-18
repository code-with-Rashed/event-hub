import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth";
import type { Role } from "../../types/role";
const role: Role = "organizer";

const route = Router();

route.post("/", auth(role), eventController.createEvent);
route.get("/", eventController.getEvents);
route.get("/:id", eventController.getEvent);
route.patch("/:id", auth("organizer"), eventController.editEvent);

export const eventRouter = route;
