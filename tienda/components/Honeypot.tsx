// Campo trampa contra robots (ver isBot en lib/rate-limit.ts). Queda fuera
// de la pantalla, fuera del orden del teclado y oculto a lectores de pantalla.
export default function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label>
        No completar
        <input name="bb_campo" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
