import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import HomeCollection from '@/components/HomeCollection';
import SizeGuide from '@/components/SizeGuide';
import { formatPrice } from '@/lib/format';
import { categoriesWithProducts, totalStock } from '@/lib/catalog';
import { getCategories, getProducts } from '@/lib/products';
import { getSettings } from '@/lib/settings';
import { MERCADO_PAGO, SITE, TESTIMONIALS, whatsappUrl } from '@/lib/site';
import { organizationJsonLd } from '@/lib/structured-data';


const IG_POSTS = [
  { src: '/img/detalles-crew.jpg', alt: 'Post de Instagram: los detalles del buzo' },
  { src: '/img/cual-va-con-vos.jpg', alt: 'Post de Instagram: ¿cuál va con vos?' },
  { src: '/img/detalles-hoodie.jpg', alt: 'Post de Instagram: los detalles del hoodie' },
];

export default async function Home() {
  const [categories, products, { freeShippingFrom }] = await Promise.all([getCategories(), getProducts(), getSettings()]);
  const onSale = categoriesWithProducts(categories, products);
  // Una tarjeta por color, alternando productos (primero un color de cada
  // uno, después el segundo color de cada uno...) y con los agotados al final.
  const cards = products
    .flatMap((product) => product.colors.map((color, round) => ({ product, color, round })))
    .sort((a, b) => Number(totalStock(a.color) === 0) - Number(totalStock(b.color) === 0) || a.round - b.round)
    .map(({ product, color }) => ({ product, colorSlug: color.slug }));

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <section className="hero">
        <div className="hero__media">
          {/* Reemplazar por la foto hero real: los dos con hoodies, playa o rambla. */}
          <Image src="/img/hoodie-negro.jpg" alt="Hoodie / Canguro Byron Bay" fill priority sizes="(max-width: 899px) 100vw, 55vw" />
        </div>
        <div className="hero__content">
          <p className="eyebrow hero__eyebrow">Colección 01 · Oversize unisex</p>
          <h1 className="hero__title">Buzos para días de mar</h1>
          <p className="hero__text">
            Algodón suave, corte holgado y el logo bordado. Para las noches de playa y las mañanas con brisa. Hechos por
            dos hermanos en Uruguay.
          </p>
          <div className="hero__ctas">
            <Link className="btn btn--dark" href="/productos">
              Ver colección
            </Link>
            <Link className="btn btn--outline hero__cta-secondary" href="/talles">
              Guía de talles
            </Link>
          </div>
        </div>
      </section>

      <HomeCollection cards={cards} categories={onSale.map((c) => ({ slug: c.slug, name: c.name }))} />

      <section className="perks" aria-label="Beneficios">
        <div className="perk">
          <h3 className="perk__title">Envíos a todo el país</h3>
          <p>{freeShippingFrom > 0 ? `Gratis desde ${formatPrice(freeShippingFrom)}. ` : ''}Te avisamos cuando sale tu pedido.</p>
        </div>
        {MERCADO_PAGO ? (
          <div className="perk">
            <h3 className="perk__title">Hasta 12 cuotas</h3>
            <p>Pagás seguro con Mercado Pago.</p>
          </div>
        ) : (
          <div className="perk">
            <h3 className="perk__title">Retiro sin costo</h3>
            <p>Coordinamos por WhatsApp el lugar y el horario.</p>
          </div>
        )}
        <div className="perk">
          <h3 className="perk__title">
            <a href={whatsappUrl()} target="_blank" rel="noopener">
              ¿Dudas? WhatsApp
            </a>
          </h3>
          <p>Te respondemos nosotros, no un bot.</p>
        </div>
      </section>

      <section className="sizes" id="talles">
        <div className="sizes__intro">
          <p className="eyebrow">Guía de talles · Corte oversize</p>
          <h2 className="h2 sizes__title">Encontrá tu talle</h2>
          <h2 className="sizes__title-mobile">¿Qué talle soy?</h2>
          <p className="sizes__text">Medidas de la prenda apoyada en plano. Si te gusta más al cuerpo, pedí un talle menos.</p>
        </div>
        <SizeGuide categories={onSale} compactOnMobile />
      </section>

      <section className="story" id="nosotros">
        <div className="story__content">
          <p className="story__script">Dos hermanos,</p>
          <h2 className="story__title">Una idea y muchas ganas de crear.</h2>
          <p className="story__text">
            Byron Bay nació en 2026 con una idea simple: buzos cómodos, de buena calidad, que quieras usar todos los días.
            Cada pedido lo armamos nosotros.
          </p>
          <a className="story__link" href={SITE.instagram} target="_blank" rel="noopener">
            Seguí la historia en Instagram →
          </a>
        </div>
        <div className="story__media">
          {/* Reemplazar por la foto de los hermanos. */}
          <Image src="/img/hoodie-gris.jpg" alt="Hoodie / Canguro Gris" fill sizes="(max-width: 899px) 100vw, 50vw" />
        </div>
      </section>

      <section className="reviews">
        <div className="reviews__list">
          <p className="eyebrow">Lo que dicen</p>
          {TESTIMONIALS.slice(0, 3).map((t) => (
            <figure key={t.quote} className="reviews__quote">
              <blockquote>“{t.quote}”</blockquote>
              <figcaption className="reviews__author">— {t.author}</figcaption>
            </figure>
          ))}
        </div>
        <div className="ig">
          {IG_POSTS.map((post) => (
            <a key={post.src} className="ig__tile" href={SITE.instagram} target="_blank" rel="noopener">
              <Image src={post.src} alt={post.alt} fill sizes="(max-width: 899px) 50vw, 15vw" />
            </a>
          ))}
          <a className="ig__tile ig__tile--cta" href={SITE.instagram} target="_blank" rel="noopener">
            <span className="ig__tag">#BYRONBAYUY</span>
            <span>Seguinos en Instagram</span>
          </a>
        </div>
      </section>
    </>
  );
}
