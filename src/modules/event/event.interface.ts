export interface IEvent {
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  price: number;
}

export interface IEventPayload extends IEvent {
  available_seats: number;
  organizer_id: number;
}

export interface IOptionalEvent extends Partial<IEvent> {}

export interface IOptionalEventPayload extends Partial<IOptionalEvent> {
  available_seats?: number;
  organizer_id: number;
}
