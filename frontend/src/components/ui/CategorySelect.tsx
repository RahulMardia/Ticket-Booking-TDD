import { Label } from '@/components/ui/label';
import './CategorySelect.css';

interface CategorySelectProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
}

const CATEGORIES = [
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
];

const CategorySelect = ({ value, onChange, id = 'event-category' }: CategorySelectProps) => {
  return (
    <div className="category-select-group">
      <Label htmlFor={id} className="category-select-label">
        Category
      </Label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="category-select-input"
      >
        {CATEGORIES.map((cat) => (
          <option key={cat.value} value={cat.value} className="category-select-option">
            {cat.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CategorySelect;
