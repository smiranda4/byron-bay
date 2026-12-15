import type { Metadata } from 'next';
import SizeGuide from '@/components/SizeGuide';

export const metadata: Metadata = {
  title: 'Guía de talles',
  description: 'Medidas del buzo y el canguro Byron Bay en talles S y M.',
};

export default function SizesPage() {
  return (
    <section className="sizes sizes--page">
      <div className="sizes__intro">
        <p className="eyebrow">Guía de talles · Corte oversize</p>
        <h1 className="h2">Encontrá tu talle</h1>
        <p className="sizes__text">
          Medidas de la prenda apoyada en plano, en centímetros. Medí un buzo que ya tengas y te quede bien, y comparalo
          con la tabla. Si te gusta más al cuerpo, pedí un talle menos.
        </p>
      </div>
      <SizeGuide />
    </section>
  );
}
