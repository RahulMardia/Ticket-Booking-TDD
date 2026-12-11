// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { getEvents } from '../redux/actions/eventActions';
import commonReducer from '../redux/reducer/commonReducer';
import * as apiService from '../lib/apiService';
import { api } from '../lib/apiConstants';

vi.mock('../lib/apiService', () => ({ makeAPIRequest: vi.fn() }));

describe('getEvents Redux Action', () => {
  let store: ReturnType<typeof configureStore<{ common: ReturnType<typeof commonReducer> }>>;

  beforeEach(() => {
    store = configureStore({ reducer: { common: commonReducer } });
    vi.clearAllMocks();
  });

  it('calls /api/events when no search filters are provided', async () => {
    const mockEvents = [{ _id: 'e1', eventCode: 'CON-1', name: 'Rock Night' }];
    const spy = vi
      .spyOn(apiService, 'makeAPIRequest')
      .mockResolvedValue({ success: true, data: mockEvents });

    const data = await store.dispatch(getEvents() as never);

    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ url: api.events }));
    expect(data).toEqual(mockEvents);
    expect(store.getState().common.eventsData).toEqual(mockEvents);
  });

  it('calls /api/events/search when filter parameters are provided', async () => {
    const mockEvents = [{ _id: 'e2', eventCode: 'CONF-2', name: 'JS Conf' }];
    const spy = vi
      .spyOn(apiService, 'makeAPIRequest')
      .mockResolvedValue({ success: true, data: mockEvents });

    const params = { name: 'JS', category: 'conference', minPrice: 500 };
    const data = await store.dispatch(getEvents(params) as never);

    expect(spy).toHaveBeenCalledWith(
      expect.objectContaining({ url: api.events_search, params }),
    );
    expect(data).toEqual(mockEvents);
  });
});
