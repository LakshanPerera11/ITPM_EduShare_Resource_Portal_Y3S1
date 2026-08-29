import { Star } from 'lucide-react';

export default function RatingStars({ value = 0, onChange, size = 18 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((rating) => (
        <button
          key={rating}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(rating)}
          className={rating <= Math.round(value) ? 'text-amber-400' : 'text-slate-300'}
          aria-label={`${rating} star`}
        >
          <Star size={size} fill="currentColor" />
        </button>
      ))}
    </div>
  );
}
