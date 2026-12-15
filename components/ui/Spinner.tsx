/**
 * Indicador de carga en SVG (no depende de Font Awesome).
 * Hereda el color del texto: `text-brand-olive`, `text-white`, etc.
 * Con `label` se anuncia a lectores de pantalla; sin `label` es solo decorativo.
 */
export function Spinner({
  className = "h-5 w-5",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span role={label ? "status" : undefined} className="inline-flex">
      <svg
        className={`animate-spin motion-reduce:animate-none ${className}`}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
        <path fill="currentColor" className="opacity-90" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
