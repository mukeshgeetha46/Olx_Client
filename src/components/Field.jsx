export default function Field({ id, label, error, registration, ...props }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-slate-700" htmlFor={id}>{label}</label>
      <input
        className="field"
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
        {...registration}
      />
      {error && <p className="text-sm text-red-700" id={`${id}-error`}>{error}</p>}
    </div>
  );
}
