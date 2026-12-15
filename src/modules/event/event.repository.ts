import { db } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IEventPayload } from "./event.interface";

const insertEvent = async (payload: IEventPayload) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
    organizer_id,
  } = payload;
  const query = await db.query(
    `
     INSERT INTO events (title,description,category,date,location,total_seats,available_seats,price,organizer_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id,
    ],
  );
  return query.rows[0];
};

const getAllEvents = async () => {
  const query = await db.query(`SELECT * FROM events ORDER BY created_at DESC`);
  return query.rows;
};

const getSearchedEvents = async (search: string) => {
  const query = await db.query(
    `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $2`,
    [`%${search}%`, `%${search}%`],
  );
  return query.rows;
};

const getEvent = async (id: number) => {
  const query = await db.query(
    `SELECT e.*,
    json_build_object(
    'id', u.id,
    'name', u.name,
    'email', u.email
  ) AS organizer
     FROM events AS e JOIN users AS u ON u.id = e.organizer_id  WHERE e.id = $1`,
    [id],
  );
  if (query.rowCount === 0) {
    throw new AppError(404, "event not found");
  }
  return query.rows[0];
};

export const eventRepository = {
  insertEvent,
  getAllEvents,
  getSearchedEvents,
  getEvent,
};
