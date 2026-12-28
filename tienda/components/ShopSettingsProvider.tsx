import { FreeShippingProvider } from './ShopSettings';
import { getSettings } from '@/lib/settings';

/** Lee los ajustes del admin y se los pasa a los componentes del navegador. */
export default async function ShopSettingsProvider({ children }: { children: React.ReactNode }) {
  const { freeShippingFrom } = await getSettings();
  return <FreeShippingProvider value={freeShippingFrom}>{children}</FreeShippingProvider>;
}
