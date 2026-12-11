import React from 'react';
import { Input } from '@/components/ui/input';
import ThemedDatePicker from '@/components/ui/ThemedDatePicker';
import './EventFilter.css';

export interface EventFilterState {
  search: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: number | '';
  maxPrice: number | '';
}

interface EventFilterProps {
  filters: EventFilterState;
  setFilters: React.Dispatch<React.SetStateAction<EventFilterState>>;
}

const EventFilter = ({ filters, setFilters }: EventFilterProps) => {
  return (
    <div className="event-filter-bar">
      <div className="event-filter-group event-filter-col-search">
        <label htmlFor="filter-search" className="event-filter-label">
          Search Name / Venue
        </label>
        <Input
          id="filter-search"
          type="text"
          placeholder="e.g. Coldplay, Stadium..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="event-filter-input"
        />
      </div>

      <div className="event-filter-group event-filter-col-category">
        <label htmlFor="filter-category" className="event-filter-label">
          Category
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="event-filter-select"
        >
          <option value="ALL">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
      </div>

      <div className="event-filter-col-dates">
        <div className="event-filter-group">
          <label htmlFor="filter-start-date" className="event-filter-label">
            From Date
          </label>
          <ThemedDatePicker
            id="filter-start-date"
            mode="date"
            value={filters.startDate}
            onChange={(val) => setFilters({ ...filters, startDate: val })}
          />
        </div>
        <div className="event-filter-group">
          <label htmlFor="filter-end-date" className="event-filter-label">
            To Date
          </label>
          <ThemedDatePicker
            id="filter-end-date"
            mode="date"
            value={filters.endDate}
            onChange={(val) => setFilters({ ...filters, endDate: val })}
          />
        </div>
      </div>

      <div className="event-filter-col-prices">
        <div className="event-filter-group">
          <label htmlFor="filter-min-price" className="event-filter-label">
            Min Price (₹)
          </label>
          <Input
            id="filter-min-price"
            type="number"
            min={0}
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) =>
              setFilters({
                ...filters,
                minPrice: e.target.value !== '' ? Number(e.target.value) : '',
              })
            }
            className="event-filter-input"
          />
        </div>
        <div className="event-filter-group">
          <label htmlFor="filter-max-price" className="event-filter-label">
            Max Price (₹)
          </label>
          <Input
            id="filter-max-price"
            type="number"
            min={0}
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) =>
              setFilters({
                ...filters,
                maxPrice: e.target.value !== '' ? Number(e.target.value) : '',
              })
            }
            className="event-filter-input"
          />
        </div>
      </div>
    </div>
  );
};

export default EventFilter;
