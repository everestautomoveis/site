import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { JsonLd } from '@/components/JsonLd';
import { formatPhone, site, whatsappLink } from '@/config/site';
import { dealerJsonLd } from '@/lib/seo';
import { CookieConsent } from '@/components/CookieConsent';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const wa = whatsappLink();
  return (
    <>
      <a href="#conteudo" className="skip-link">
        Pular para o conteúdo
      </a>
      <Header
        ctaHref={wa ?? '/contato'}
        ctaExternal={Boolean(wa)}
        contactLine={site.phone ? `Telefone: ${formatPhone(site.phone)}` : undefined}
      />
      <main id="conteudo">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <CookieConsent />
      <JsonLd data={dealerJsonLd()} />
    </>
  );
}
