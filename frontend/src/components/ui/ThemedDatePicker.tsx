import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import './ThemedDatePicker.css';

interface ThemedDatePickerProps {
  id?: string;
  mode: 'date' | 'datetime';
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad2 = (n: number): string => String(n).padStart(2, '0');

const parseParts = (value: string) => {
  if (!value) return null;
  const [datePart, timePart] = value.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return null;
  const [hh, mm] = (timePart || '18:00').split(':').map(Number);
  return {
    year: y,
    month: m - 1,
    day: d,
    hour: Number.isFinite(hh) ? hh : 18,
    minute: Number.isFinite(mm) ? mm : 0,
  };
};

const formatDisplay = (value: string, mode: 'date' | 'datetime'): string => {
  const parts = parseParts(value);
  if (!parts) return '';
  const dateStr = `${pad2(parts.day)}-${pad2(parts.month + 1)}-${parts.year}`;
  if (mode === 'date') return dateStr;
  return `${dateStr}, ${pad2(parts.hour)}:${pad2(parts.minute)}`;
};

const ThemedDatePicker = ({
  id,
  mode,
  value,
  onChange,
  placeholder,
}: ThemedDatePickerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const parsed = parseParts(value);
  const now = new Date();

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.year ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? now.getMonth());
  const [hour, setHour] = useState(parsed?.hour ?? 18);
  const [minute, setMinute] = useState(parsed?.minute ?? 0);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setHour(parsed.hour);
      setMinute(parsed.minute);
    }
  }, [value]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const emitValue = (y: number, m: number, d: number, h = hour, min = minute) => {
    const dateStr = `${y}-${pad2(m + 1)}-${pad2(d)}`;
    if (mode === 'date') {
      onChange(dateStr);
    } else {
      onChange(`${dateStr}T${pad2(h)}:${pad2(min)}`);
    }
  };

  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

  const cells: Array<{ day: number; monthOffset: number }> = [];
  for (let i = firstDayOffset - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, monthOffset: -1 });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, monthOffset: 0 });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.length - (firstDayOffset + daysInMonth) + 1, monthOffset: 1 });
  }

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectCell = (day: number, monthOffset: number) => {
    const target = new Date(viewYear, viewMonth + monthOffset, day);
    const nextY = target.getFullYear();
    const nextM = target.getMonth();
    const nextD = target.getDate();
    setViewYear(nextY);
    setViewMonth(nextM);
    emitValue(nextY, nextM, nextD);
    if (mode === 'date') {
      setIsOpen(false);
    }
  };

  const handleTimeChange = (nextHour: number, nextMin: number) => {
    setHour(nextHour);
    setMinute(nextMin);
    if (parsed) {
      emitValue(parsed.year, parsed.month, parsed.day, nextHour, nextMin);
    } else {
      emitValue(viewYear, viewMonth, now.getDate(), nextHour, nextMin);
    }
  };

  const handleToday = () => {
    const t = new Date();
    setViewYear(t.getFullYear());
    setViewMonth(t.getMonth());
    emitValue(t.getFullYear(), t.getMonth(), t.getDate());
    if (mode === 'date') setIsOpen(false);
  };

  const display = formatDisplay(value, mode);
  const fallbackPlaceholder = mode === 'date' ? 'dd-mm-yyyy' : 'dd-mm-yyyy --:--';

  return (
    <div ref={containerRef} className="themed-dp-wrapper">
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="themed-dp-trigger"
      >
        <span className={display ? 'themed-dp-value' : 'themed-dp-placeholder'}>
          {display || placeholder || fallbackPlaceholder}
        </span>
        <span className="themed-dp-icons">
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear date"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  onChange('');
                }
              }}
              className="themed-dp-clear"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <Calendar className="themed-dp-cal-icon" />
        </span>
      </button>

      {isOpen && (
        <div className="themed-dp-popover" role="dialog" aria-label="Date picker">
          <div className="themed-dp-header">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Previous month"
              className="themed-dp-nav-btn"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="themed-dp-month-label">
              {MONTHS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Next month"
              className="themed-dp-nav-btn"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="themed-dp-weekdays">
            {WEEKDAYS.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          <div className="themed-dp-days">
            {cells.map((cell, idx) => {
              const cellDate = new Date(viewYear, viewMonth + cell.monthOffset, cell.day);
              const isSelected =
                parsed !== null &&
                cellDate.getFullYear() === parsed.year &&
                cellDate.getMonth() === parsed.month &&
                cellDate.getDate() === parsed.day;
              const isToday =
                cellDate.getFullYear() === now.getFullYear() &&
                cellDate.getMonth() === now.getMonth() &&
                cellDate.getDate() === now.getDate();

              const classes = [
                'themed-dp-day',
                cell.monthOffset !== 0 ? 'themed-dp-day-outside' : '',
                isToday ? 'themed-dp-day-today' : '',
                isSelected ? 'themed-dp-day-selected' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={`${cell.monthOffset}-${cell.day}-${idx}`}
                  type="button"
                  onClick={() => handleSelectCell(cell.day, cell.monthOffset)}
                  className={classes}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {mode === 'datetime' && (
            <div className="themed-dp-time-row">
              <span className="themed-dp-time-label">Time</span>
              <div className="themed-dp-time-selects">
                <select
                  aria-label="Hour"
                  value={hour}
                  onChange={(e) => handleTimeChange(Number(e.target.value), minute)}
                  className="themed-dp-select"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {pad2(h)}
                    </option>
                  ))}
                </select>
                <span>:</span>
                <select
                  aria-label="Minute"
                  value={minute}
                  onChange={(e) => handleTimeChange(hour, Number(e.target.value))}
                  className="themed-dp-select"
                >
                  {Array.from({ length: 60 }, (_, m) => (
                    <option key={m} value={m}>
                      {pad2(m)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="themed-dp-footer">
            <button type="button" onClick={() => onChange('')} className="themed-dp-footer-link">
              Clear
            </button>
            <button type="button" onClick={handleToday} className="themed-dp-footer-link">
              Today
            </button>
            {mode === 'datetime' && (
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="themed-dp-done-btn"
              >
                Done
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemedDatePicker;
