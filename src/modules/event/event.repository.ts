import { db } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IEventPayload, IOptionalEventPayload } from "./event.interface";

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

const fetchEvent = async (id: number) => {
  const query = await db.query(`SELECT * FROM events WHERE id = $1`, [id]);
  if (query.rowCount === 0) {
    throw new AppError(404, "event not found");
  }
  return query.rows[0];
};

// get specific total number of confirmed event booking
const getTotalConfirmedEventBooking = async (
  eventId: number,
): Promise<number> => {
  const query = await db.query(
    `SELECT COALESCE(SUM(tickets_booked),0) as "totalBookedEvent" FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return Number(query.rows[0].totalBookedEvent);
};

// update event info
const updateEvent = async (id: number, payload: IOptionalEventPayload) => {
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
     UPDATE events SET 
     title = COALESCE($1,title), 
     description = COALESCE($2,description), 
     category = COALESCE($3,category) , 
     date = COALESCE($4,date), 
     location = COALESCE($5,location), 
     total_seats = COALESCE($6,total_seats), 
     available_seats = COALESCE($7,available_seats), 
     price = COALESCE($8,price), 
     organizer_id = $9 , 
     updated_at = NOW() 
     WHERE id = $10 
     RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      organizer_id,
      id,
    ],
  );

  return query.rows[0];
};

const deleteEvent = async (id: number) => {
  await db.query(`DELETE FROM events WHERE id = $1`, [id]);
};

export const eventRepository = {
  insertEvent,
  getAllEvents,
  getSearchedEvents,
  getEvent,
  fetchEvent,
  getTotalConfirmedEventBooking,
  updateEvent,
  deleteEvent,
};
