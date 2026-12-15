/** Muestra un dato del comercio; si todavía dice "COMPLETAR", lo resalta. */
export default function Pending({ value }: { value: string }) {
  if (!value.startsWith('COMPLETAR')) return <>{value}</>;
  return <mark className="pending">{value.replace(/^COMPLETAR:\s*/, '[') + ']'}</mark>;
}
