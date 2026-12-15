'use client';

import { useState } from 'react';
import ProductGallery from './ProductGallery';
import Swatches from './Swatches';
import SizeGuide from './SizeGuide';
import FavoriteButton from './FavoriteButton';
import Stars from './Stars';
import StockAlert from './StockAlert';
import TrackEvent from './TrackEvent';
import { track } from '@/lib/analytics';
import { cart, useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { variantId, type Category, type Product, type Size } from '@/lib/catalog';
import { MERCADO_PAGO, SITE, whatsappUrl } from '@/lib/site';

export default function ProductDetail({
  product,
  initialColor,
  loading = false,
  rating,
  sizeGuide,
}: {
  product: Product;
  initialColor: string;
  /** La categoría del producto, con su guía de talles (si tiene medidas cargadas). */
  sizeGuide?: Category;
  rating?: { average: number; count: number };
  /** Mientras llega el color de la URL: sin foto, para no mostrar otro color. */
  loading?: boolean;
}) {
  const { items } = useCart();
  const [colorSlug, setColorSlug] = useState(initialColor);
  const [size, setSize] = useState<Size | null>(null);
  const [error, setError] = useState('');
  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const stock = size ? color.stock[size] : 0;
  const inCart = size ? (items.find((i) => i.id === variantId(product, color, size))?.qty ?? 0) : 0;
  const left = stock - inCart;

  function selectColor(slug: string) {
    setColorSlug(slug);
    setError('');
    const next = product.colors.find((c) => c.slug === slug);
    if (size && next && next.stock[size] === 0) setSize(null);
    // Mantener el color en la URL para poder compartir el link.
    window.history.replaceState(null, '', `?color=${slug}`);
  }

  function addToCart() {
    if (!size) {
      setError('Elegí un talle.');
      return;
    }
    if (left <= 0) {
      setError('Ya tenés en el carrito todo el stock de este talle.');
      return;
    }
    track('add_to_cart', {
      items: [{ id: product.slug, name: product.name, variant: `${color.name} ${size}`, price: product.price, qty: 1 }],
      value: product.price,
    });
    cart.add({
      id: variantId(product, color, size),
      productSlug: product.slug,
      name: product.name,
      colorSlug: color.slug,
      colorName: color.name,
      size,
      price: product.price,
      image: color.image,
      maxQty: color.stock[size],
    });
  }

  return (
    <div className="pdp">
      {!loading && (
        <TrackEvent event="view_item" items={[{ id: product.slug, name: product.name, variant: color.name, price: product.price, qty: 1 }]} value={product.price} />
      )}
      <div className="pdp__media">
        {loading ? (
          <div className="gallery__track">
            <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />
          </div>
        ) : (
          <ProductGallery key={color.slug} images={color.images} alt={`${product.name} ${color.name}`} />
        )}
      </div>
      <div className="pdp__info">
        <p className="eyebrow">Colección 01 · Oversize unisex</p>
        <div className="pdp__title-row">
          <h1 className="pdp__title">{product.name}</h1>
          <FavoriteButton productSlug={product.slug} colorSlug={color.slug} name={`${product.name} ${color.name}`} className="pdp__fav" />
        </div>
        <p className="pdp__price">{formatPrice(product.price)}</p>
        {rating && (
          <a href="#reviews-title" className="pdp__rating">
            <Stars value={rating.average} /> {rating.count} {rating.count === 1 ? 'reseña' : 'reseñas'}
          </a>
        )}
        {MERCADO_PAGO && <p className="pdp__installments">Hasta 12 cuotas con Mercado Pago</p>}

        <div className="pdp__field">
          <span className="pdp__label">
            Color: <strong>{color.name}</strong>
          </span>
          <Swatches colors={product.colors} selected={color.slug} onSelect={selectColor} size="lg" />
        </div>

        <div className="pdp__field">
          <span className="pdp__label">Talle</span>
          <div className="sizes-picker" role="radiogroup" aria-label="Talle">
            {product.sizes.map((s) => {
              const out = color.stock[s] === 0;
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={size === s}
                  disabled={out}
                  className={`size-option${size === s ? ' is-active' : ''}`}
                  onClick={() => {
                    setSize(s);
                    setError('');
                  }}
                >
                  {s}
                  {out && <span className="visually-hidden"> (agotado)</span>}
                </button>
              );
            })}
          </div>
          {size && left > 0 && stock <= 3 && <span className="pdp__stock">¡Quedan {left}!</span>}
          {error && (
            <span className="pdp__error" role="alert">
              {error}
            </span>
          )}
        </div>

        <button type="button" className="btn btn--dark btn--block" onClick={addToCart}>
          Agregar al carrito
        </button>
        <a
          className="btn btn--outline btn--block pdp__wa"
          href={whatsappUrl(`Hola! Quiero comprar ${product.name} ${color.name}${size ? ` talle ${size}` : ''}.`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {SITE.whatsappNumber ? 'Comprar por WhatsApp' : 'Consultar por Instagram'}
        </a>
        <StockAlert key={color.slug} product={product} color={color} />

        <p className="pdp__desc">{product.description}</p>

        <dl className="pdp__details">
          {product.details.map((d) => (
            <div key={d.label}>
              <dt>{d.label}</dt>
              <dd>{d.value}</dd>
            </div>
          ))}
        </dl>

        {sizeGuide && sizeGuide.chart.length > 0 && (
          <details className="pdp__accordion">
            <summary>Guía de talles</summary>
            <p>Medidas de la prenda apoyada en plano. Si te gusta más al cuerpo, pedí un talle menos.</p>
            <SizeGuide categories={[sizeGuide]} />
          </details>
        )}
        <details className="pdp__accordion">
          <summary>Envíos y cambios</summary>
          <p>Envíos a todo Uruguay. Te avisamos cuando sale tu pedido. ¿Dudas con el talle? Escribinos antes de comprar.</p>
        </details>
      </div>
    </div>
  );
}
