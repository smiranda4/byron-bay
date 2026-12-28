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
| `/checkout` | Finalizar compra: datos, envío o retiro |
| `/pedido/[id]` | Confirmación y estado del pedido (recibido, pagado, enviado) |
| `/favoritos` | Favoritos (se guardan en el navegador, sin cuenta) |
| `/seguimiento` | Seguir mi pedido: con el número y el email lleva a su página |
| `/talles` | Guía de talles |
| `/cambios-y-devoluciones` | Cambios, devoluciones y arrepentimiento |
| `/privacidad` | Política de privacidad (Ley 18.331) |
| `/arrepentimiento` | Botón de arrepentimiento (obligatorio desde el 1/1/2027) |
| `/admin` | Panel de admin: pedidos, productos y arrepentimientos (con contraseña) |

El carrito se guarda en el navegador, así que funciona sin cuenta y sobrevive a recargar la página.

## Conectar Supabase (productos, stock y pedidos)

Sin configurar nada, la tienda usa los productos de ejemplo de `lib/catalog-example.ts`. Para usar la base de datos:

1. Creá un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, corré en este orden: `supabase/migrations/0001_catalogo_y_pedidos.sql`, `supabase/seed.sql` (carga los productos de ejemplo) y después cada archivo de `supabase/migrations/` que sigue (`0002_…`, `0003_…`, etc.). Si ya corriste algunos, corré solo los nuevos, en orden.
3. Copiá `.env.example` como `.env.local` y completá la URL y las claves (Project Settings → API Keys).
4. Reiniciá `npm run dev`.

Los precios y el stock se cambian desde el panel de admin (`/admin`) o en **Table Editor** de Supabase. Desde Table Editor la tienda los toma en hasta un minuto.

**Categorías** (buzos, hoodies, remeras, gorros…): se crean en el admin, en **Categorías**, cada una con sus talles (ej. `S, M, L` o `Único`) y su guía de medidas. El menú Pilchas, los filtros, el pie y la guía de talles las muestran solas cuando tienen al menos un producto visible. Necesita la migración `0009_categorias.sql`; sin ella la tienda sigue con buzos y hoodies en S y M.

**Fotos:** cada color tiene una foto principal (la de las tarjetas) y hasta 8 más (espalda, detalle del bordado, puesto) que se ven en la ficha, deslizando en el celular o con miniaturas. Se suman en Productos → Colores y fotos, donde también se elige cuál es la principal. Necesita la migración `0010_fotos.sql`.

El stock se descuenta recién cuando un pago se aprueba, con la función `confirm_order_paid`: descuenta todo el pedido junto, no lo hace dos veces si Mercado Pago avisa dos veces, y si un talle ya no alcanza no descuenta nada.

## Checkout

El cliente completa sus datos y elige envío a Montevideo, al interior o retiro. El servidor vuelve a leer precios y stock de Supabase (no confía en lo que manda el navegador) y guarda el pedido como **pendiente**. Hasta que esté Mercado Pago, la confirmación le dice al cliente que le escribimos por WhatsApp para coordinar el pago. Mientras `MERCADO_PAGO` esté en `false` en `lib/site.ts`, la web tampoco promete cuotas (barra de arriba, portada y ficha) y el checkout avisa antes de confirmar; al conectar Mercado Pago se pasa a `true`. Los pedidos se ven en la tabla `orders` de Supabase.

Sin Supabase configurado, el botón ofrece mandar el pedido por WhatsApp.

## Mails a clientes

La tienda manda mails con [Resend](https://resend.com) (gratis hasta 3.000 por mes). Para activarlos:

1. Creá una cuenta en resend.com.
2. En **Domains**, agregá el dominio de la tienda y cargá los registros DNS que te muestra (donde compraste el dominio). Esperá a que diga "Verified".
3. En **API Keys**, creá una clave.
4. En `.env.local` (y en Vercel al publicar) completá `RESEND_API_KEY`, `EMAIL_FROM` (ej. `Byron Bay <pedidos@tudominio.uy>`) y, si querés, `EMAIL_REPLY_TO` con el mail donde querés recibir las respuestas.

Sin esto la tienda funciona igual: los mails no salen y se ven en la consola de `npm run dev`.

Mails que manda:

- **Pedido recibido**, **pago confirmado**, **enviado** (con el número de seguimiento, si lo cargaste) y **cancelado**: al cliente, cuando cambia el estado en el admin. Todos traen el botón "Ver mi pedido".
- **Pedido nuevo**: a vos, si completás `ADMIN_EMAIL`.
- **Volvió el stock**: a quien lo pidió en la ficha de un talle agotado.

## Google Analytics y píxel de Meta

Sirven para ver cuánta gente entra, qué mira y de qué anuncio de Instagram viene cada venta. Se cargan solo si el cliente acepta el aviso de cookies (Ley 18.331), y el admin no se mide.

1. **Google Analytics:** en analytics.google.com creá una propiedad para la tienda y un flujo de datos web. Copiá el "ID de medición" (empieza con `G-`) en `NEXT_PUBLIC_GA_ID`.
2. **Píxel de Meta:** en business.facebook.com → Administrador de eventos → Conectar orígenes de datos → Web, creá el píxel. Copiá su número en `NEXT_PUBLIC_META_PIXEL_ID`.
3. Ponelos en `.env.local` y en Vercel, y volvé a compilar (estas variables se leen al compilar).

Eventos que se mandan a los dos: página vista, producto visto, agregado al carrito, inicio de compra y compra (con el número de pedido, una sola vez por pedido).

## Google, Instagram y Facebook

**Google (precio, stock y estrellas en los resultados).** Cada ficha le cuenta a Google, sin que se vea en la página, el precio, si hay stock de cada color y talle, y el promedio de estrellas de las reseñas aprobadas. La portada le cuenta el nombre de la marca, el logo y el Instagram. No hay que hacer nada: Google lo lee solo cuando visita la tienda publicada. Para verlo antes, pegá la dirección de una ficha en [la prueba de resultados enriquecidos](https://search.google.com/test/rich-results). Para que Google la visite antes, sumá la tienda a [Search Console](https://search.google.com/search-console) y cargá `https://<tu dominio>/sitemap.xml`.

**Catálogo para Instagram y Facebook.** En `https://<tu dominio>/catalogo.xml` está la lista de todas las prendas (una fila por color y talle) con foto, precio y stock, en el formato que piden Meta y Google. Se actualiza sola cuando cambiás algo en el admin.

1. En business.facebook.com → Commerce Manager → Agregar catálogo → Comercio electrónico → Subir información del producto → Feed de datos → "Usar una URL".
2. Pegá `https://<tu dominio>/catalogo.xml`, moneda UYU, y elegí que se actualice todos los días.
3. Para etiquetar productos en Instagram: en Commerce Manager conectá la cuenta de Instagram `@byronbay.uy` y pedí la aprobación (Meta la revisa unos días). Meta habilita las etiquetas según el país; si todavía no está para Uruguay, el catálogo igual sirve para los anuncios de catálogo de Instagram y Facebook, que muestran a cada persona las prendas que miró.
4. Opcional: el mismo enlace sirve para Google Merchant Center (Productos → Agregar productos → Feed programado), para salir en la pestaña Shopping de Google.

## Panel de admin

Entrá a `/admin` (abre en Resumen) con la contraseña de `ADMIN_PASSWORD` (en `.env.local`, 8 caracteres o más). Necesita Supabase conectado, con la clave secreta.

- **Resumen:** ventas del mes (y comparación con el anterior), pedidos pagados, ticket promedio, pedidos sin pagar, ventas de los últimos 30 días, los 5 más vendidos y los talles con stock bajo.
- **Pedidos:** lista por estado (sin pagar, pagado, enviado, cancelado), con "Descargar para Excel" (planilla .xlsx con todos los pedidos del filtro elegido: cliente, dirección, prendas, montos, fechas y seguimiento), y detalle con los datos del cliente y un botón para escribirle por WhatsApp. Cuando te pagan por transferencia o en efectivo, "Marcar como pagado" descuenta el stock; después, "Marcar como enviado". Un pedido sin pagar se puede cancelar.
- **Productos:** precio, nombre, descripción, etiqueta (por ejemplo "Más vendido"), si se ve en la tienda y el stock de cada color y talle. Los cambios se ven en la tienda en unos segundos.
- **Nuevo producto:** se crea oculto; se le agregan colores (nombre, tono y foto) y se marca visible. Las fotos se achican en el navegador y se guardan en Supabase Storage, en el bucket `productos`, que se crea solo la primera vez.
- **Quitar:** un color o un producto se puede quitar si nunca se vendió. Si ya tiene pedidos, se oculta (producto) o se deja con stock 0 (color).
- **Cupones:** código, porcentaje o monto fijo, y opcionalmente compra mínima, cantidad de usos, fecha de vencimiento y "solo primera compra". Se pueden pausar o borrar. El cliente lo escribe en el checkout; el descuento se aplica sobre las prendas (sin envío) y se recalcula en el servidor. Los usos se cuentan cuando el pedido se paga.
- **Envíos:** el monto desde el que el envío es gratis (0 para no ofrecerlo). Cambia a la vez la barra de arriba, la portada, la barra del carrito y el cálculo del checkout. Necesita la migración `0011_ajustes.sql`.
- **Aviso de stock:** en la tabla de stock se ve cuántas personas esperan cada talle agotado. Al cargar stock en un talle que estaba en 0, les llega un mail a todos.
- **Reseñas:** las deja el cliente desde la página de su pedido cuando está enviado (puntaje, texto y foto opcional). Se publican en la ficha, con el promedio de estrellas, cuando las aprobás acá. Se pueden ocultar o borrar.
- **Newsletter:** cuántos se anotaron (desde el pie de la tienda o al comprar) y "Descargar para Excel" con el link de baja de cada uno, para subir la lista a Mailchimp, Brevo o Resend.
- La sesión dura 14 días. Cambiar la contraseña cierra todas las sesiones.

## Antes de publicar (en este orden)

1. Corré en Supabase todas las migraciones, incluidas `0008_seguridad.sql` (freno contra el spam y privacidad de las reseñas; sin ella el freno solo cuenta en la memoria de cada servidor), `0009_categorias.sql` (categorías y talles desde el admin), `0010_fotos.sql` (varias fotos por color) y `0011_ajustes.sql` (monto del envío gratis desde el admin).
2. Cambiá (rotá) la clave secreta de Supabase **antes** de mandar el primer mail del newsletter: los links de baja se firman con esa clave, y si la cambiás después, los links que ya mandaste dejan de andar.
3. Cargá todas las variables en Vercel (sobre todo `ADMIN_PASSWORD`, con una contraseña larga) **antes** de la primera publicación. Si falta, las descargas de Excel del admin quedan trabadas hasta volver a publicar.

La tienda frena a quien manda demasiados formularios seguidos (pedidos, cupones, newsletter, avisos, seguimiento, arrepentimiento, reseñas y la entrada al admin) y tiene un campo trampa invisible para robots. Los límites se cambian en `lib/rate-limit.ts`.

## Dónde se cambia cada cosa

- **Productos, precios y stock:** en Supabase (ver arriba). Sin Supabase, en `lib/catalog-example.ts`.
- **Medidas de talles:** `lib/catalog.ts`.
- **Monto del envío gratis:** en el admin → Envíos (0 para no ofrecerlo). Necesita la migración `0011_ajustes.sql`; sin ella se usa `DEFAULT_FREE_SHIPPING_FROM` de `lib/shipping.ts`.
- **Costos y formas de envío:** `lib/shipping.ts` (los de ahora son de ejemplo).
- **Datos del comercio (razón social, RUT, domicilio, email) y testimonios:** `lib/site.ts`. Lo que dice "COMPLETAR" se ve resaltado en amarillo en la web.
- **Vista previa al compartir:** `app/opengraph-image.jpg` (1200 × 630). Al publicar, `NEXT_PUBLIC_SITE_URL` con el dominio (en Vercel se completa solo).
- **WhatsApp e Instagram:** `lib/site.ts`. Sin número de WhatsApp, los botones abren Instagram.
- **Estilos:** `app/globals.css` (colores y fuentes arriba de todo, en `:root`).
- **Fotos:** `public/img/`.

## Etapas

1. Base, catálogo, ficha de producto y carrito.
2. Productos, stock y pedidos en Supabase.
3. Checkout sin cuenta, con envío o retiro.
4. Pagos con Mercado Pago.
5. Panel de admin.
6. Marca: páginas legales, botón de arrepentimiento, testimonios, vista previa al compartir y SEO (esta).
7. Cuentas de usuario.
