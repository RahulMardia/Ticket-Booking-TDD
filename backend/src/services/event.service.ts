import Event from '../models/Event';
import { AppError } from '../utils/AppError';

export interface CreateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string | Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export interface SearchEventsQuery {
  search?: string;
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
}

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseValidDate = (value: string | Date, fieldName: string): Date => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`Invalid ${fieldName}`, 400);
  }
  return parsed;
};

export const createEvent = async (data: CreateEventInput) => {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = data;

  if (
    !eventCode?.trim() ||
    !name?.trim() ||
    !venue?.trim() ||
    !category?.trim() ||
    !dateTime ||
    ticketPrice === undefined ||
    seatsAvailable === undefined
  ) {
    throw new AppError('All event fields are required', 400);
  }

  const normalizedCode = eventCode.trim();
  const parsedDate = parseValidDate(dateTime, 'dateTime');

  if (typeof ticketPrice !== 'number' || ticketPrice < 0) {
    throw new AppError('Ticket price must be a non-negative number', 400);
  }

  if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
    throw new AppError('Seats available must be a non-negative whole number', 400);
  }

  const existing = await Event.findOne({ eventCode: normalizedCode });
  if (existing) {
    throw new AppError('Event code already exists', 409);
  }

  return Event.create({
    eventCode: normalizedCode,
    name: name.trim(),
    venue: venue.trim(),
    category: category.trim().toLowerCase(),
    dateTime: parsedDate,
    ticketPrice,
    seatsAvailable,
  });
};

export const getUpcomingEvents = async () => {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 });
};

export const searchEvents = async (query: SearchEventsQuery) => {
  const filter: Record<string, unknown> = {};

  if (query.search?.trim()) {
    const tokens = query.search.trim().split(/\s+/).filter(Boolean);
    filter.$and = tokens.map((token) => {
      const regex = { $regex: escapeRegex(token), $options: 'i' };
      return {
        $or: [{ name: regex }, { venue: regex }, { eventCode: regex }, { category: regex }],
      };
    });
  } else {
    if (query.name?.trim()) {
      filter.name = { $regex: escapeRegex(query.name.trim()), $options: 'i' };
    }
    if (query.venue?.trim()) {
      filter.venue = { $regex: escapeRegex(query.venue.trim()), $options: 'i' };
    }
  }

  if (query.category?.trim()) {
    filter.category = {
      $regex: `^${escapeRegex(query.category.trim())}$`,
      $options: 'i',
    };
  }

  if (query.minPrice !== undefined && query.minPrice !== '') {
    const min = Number(query.minPrice);
    if (Number.isNaN(min)) {
      throw new AppError('Invalid minPrice', 400);
    }
    filter.ticketPrice = { ...(filter.ticketPrice as object), $gte: min };
  }

  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    const max = Number(query.maxPrice);
    if (Number.isNaN(max)) {
      throw new AppError('Invalid maxPrice', 400);
    }
    filter.ticketPrice = { ...(filter.ticketPrice as object), $lte: max };
  }

  if (query.startDate || query.endDate) {
    const dateFilter: Record<string, Date> = {};
    if (query.startDate) {
      dateFilter.$gte = parseValidDate(query.startDate, 'startDate');
    }
    if (query.endDate) {
      const end = parseValidDate(query.endDate, 'endDate');
      if (/^\d{4}-\d{2}-\d{2}$/.test(query.endDate.trim())) {
        end.setUTCHours(23, 59, 59, 999);
      }
      dateFilter.$lte = end;
    }
    filter.dateTime = dateFilter;
  } else {
    filter.dateTime = { $gt: new Date() };
  }

  return Event.find(filter).sort({ dateTime: 1 });
};

export const updateEvent = async (id: string, data: Partial<CreateEventInput>) => {
  const existingTarget = await Event.findById(id);
  if (!existingTarget) {
    throw new AppError('Event not found', 404);
  }

  const updatePayload: Record<string, unknown> = { ...data };

  if (data.eventCode !== undefined) {
    const normalizedCode = data.eventCode.trim();
    if (!normalizedCode) {
      throw new AppError('Event code cannot be empty', 400);
    }
    const duplicate = await Event.findOne({
      eventCode: normalizedCode,
      _id: { $ne: id },
    });
    if (duplicate) {
      throw new AppError('Event code already exists', 409);
    }
    updatePayload.eventCode = normalizedCode;
  }

  if (data.dateTime !== undefined) {
    updatePayload.dateTime = parseValidDate(data.dateTime, 'dateTime');
  }

  if (
    data.ticketPrice !== undefined &&
    (typeof data.ticketPrice !== 'number' || data.ticketPrice < 0)
  ) {
    throw new AppError('Ticket price must be a non-negative number', 400);
  }

  if (
    data.seatsAvailable !== undefined &&
    (!Number.isInteger(data.seatsAvailable) || data.seatsAvailable < 0)
  ) {
    throw new AppError('Seats available must be a non-negative whole number', 400);
  }

  const updated = await Event.findByIdAndUpdate(id, updatePayload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError('Event not found', 404);
  }

  return updated;
};

export const deleteEvent = async (id: string) => {
  const deleted = await Event.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Event not found', 404);
  }
  return deleted;
};
