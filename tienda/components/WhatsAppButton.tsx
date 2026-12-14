import { whatsappUrl } from '@/lib/site';

export default function WhatsAppButton() {
  return (
    <a className="wa-sticky" href={whatsappUrl()} target="_blank" rel="noopener">
      Pedir por WhatsApp
    </a>
  );
}
