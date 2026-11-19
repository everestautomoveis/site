import { whatsappLink } from '@/config/site';
import { IconWhatsApp } from './Icons';

export function WhatsAppFloat() {
  const href = whatsappLink();
  if (!href) return null;
  return (
    <a className="wa-float" href={href} target="_blank" rel="noopener noreferrer" aria-label="Conversar no WhatsApp">
      <IconWhatsApp />
    </a>
  );
}
