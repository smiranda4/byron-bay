# Tienda Byron Bay

La tienda online de Byron Bay, hecha con Next.js 16 (App Router, TypeScript).

## Cómo correrla

Hace falta Node.js 20 o más nuevo.

```bash
cd tienda
npm install
npm run dev
```

Abrí http://localhost:3000.

Otros comandos: `npm run build` (compilar para producción), `npm start` (servir lo compilado), `npm run lint`.

## Qué hay

| Ruta | Página |
| --- | --- |
| `/` | Portada (diseño de la landing) |
| `/productos` | Catálogo con filtros (`?tipo=buzo`, `?tipo=canguro`) y búsqueda (`?q=`) |
| `/productos/[slug]` | Ficha de producto: color, talle, stock, agregar al carrito (`?color=` elige el color) |
| `/carrito` | Carrito completo |
| `/talles` | Guía de talles |

El carrito se guarda en el navegador, así que funciona sin cuenta y sobrevive a recargar la página.

## Dónde se cambia cada cosa

- **Productos, precios, stock y medidas:** `lib/catalog.ts`. Los precios y el stock son de ejemplo; desde la etapa 4 se cargan en el panel de admin.
- **WhatsApp e Instagram:** `lib/site.ts`. Sin número de WhatsApp, los botones abren Instagram.
- **Estilos:** `app/globals.css` (colores y fuentes arriba de todo, en `:root`).
- **Fotos:** `public/img/`.

## Etapas

1. Base, catálogo, ficha de producto y carrito (esta).
2. Supabase y usuarios.
3. Checkout y pagos con Mercado Pago.
4. Panel de admin.
5. Páginas legales, contacto, redes y SEO.
