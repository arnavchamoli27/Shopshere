export default function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex justify-center py-20">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-line border-t-cobalt" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
