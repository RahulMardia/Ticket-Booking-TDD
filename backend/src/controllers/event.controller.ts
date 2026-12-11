import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as eventService from '../services/event.service';

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.createEvent(req.body);

  res.status(201).json({
    success: true,
    message: 'Event created successfully',
    data: event,
  });
});

export const getUpcomingEvents = asyncHandler(async (_req: Request, res: Response) => {
  const events = await eventService.getUpcomingEvents();

  res.status(200).json({
    success: true,
    data: events,
  });
});

export const searchEvents = asyncHandler(async (req: Request, res: Response) => {
  const events = await eventService.searchEvents(req.query as eventService.SearchEventsQuery);

  res.status(200).json({
    success: true,
    data: events,
  });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.updateEvent(String(req.params.id), req.body);

  res.status(200).json({
    success: true,
    message: 'Event updated successfully',
    data: event,
  });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.deleteEvent(String(req.params.id));

  res.status(200).json({
    success: true,
    message: 'Event deleted successfully',
    data: event,
  });
});
