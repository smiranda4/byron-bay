import { getProducts } from '@/lib/products';
import { SITE } from '@/lib/site';
import { absoluteUrl, productUrl, productVariants, variantTitle } from '@/lib/structured-data';
import { variantId } from '@/lib/catalog';

// Catálogo de productos para Instagram y Facebook (Meta Commerce Manager) y
// para Google Merchant Center. Es la lista de prendas en el formato que leen
// los dos: se carga una vez la dirección https://<tienda>/catalogo.xml y ellos
// la vuelven a leer solos (por ejemplo, cada día) para tomar precios y stock.
// Cada color y talle es una fila; las del mismo producto comparten item_group_id.

function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);
}

export async function GET() {
  const products = await getProducts();
  const items = products.flatMap(productVariants).map((v) => {
    const fields: [string, string][] = [
      ['g:id', variantId(v.product, v.color, v.size)],
      ['g:item_group_id', v.product.slug],
      ['g:title', variantTitle(v)],
      ['g:description', v.product.description],
      ['g:link', productUrl(v.product, v.color)],
      ['g:image_link', absoluteUrl(v.color.image)],
      ['g:availability', v.stock > 0 ? 'in stock' : 'out of stock'],
      ['g:price', `${v.product.price.toFixed(2)} UYU`],
      ['g:condition', 'new'],
      ['g:brand', SITE.name],
      ['g:color', v.color.name],
      ['g:size', v.size],
      ['g:identifier_exists', 'no'],
    ];
    return `<item>\n${fields.map(([k, val]) => `  <${k}>${escapeXml(val)}</${k}>`).join('\n')}\n</item>`;
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>${escapeXml(SITE.name)}</title>
<link>${escapeXml(absoluteUrl('/'))}</link>
<description>Catálogo de ${escapeXml(SITE.name)}</description>
${items.join('\n')}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
