export default function StarRating({ value = 0, count }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1 text-gold-500">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i}>{i < rounded ? '★' : '☆'}</span>
      ))}
      {typeof count === 'number' && (
        <span className="ml-1 text-xs text-blush-900/60">({count})</span>
      )}
    </span>
  );
}
