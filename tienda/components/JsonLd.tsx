import { jsonLdScript } from '@/lib/structured-data';

/** Datos estructurados para Google (no se ven en la página). */
export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }} />;
}
