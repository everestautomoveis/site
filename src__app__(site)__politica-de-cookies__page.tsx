import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CookiePreferencesButton } from '@/components/CookieConsent';
import { PrivacyContact } from '@/components/PolicyBits';
import { activeTools, hasAnalytics, hasMarketing, POLICIES_UPDATED_AT } from '@/config/tracking';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Política de Cookies',
  description: 'Quais cookies o site da Everest Automóveis utiliza e como gerenciar suas preferências.',
  path: '/politica-de-cookies',
});

export default function CookiePolicyPage() {
  const tools = activeTools();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Política de Cookies', href: '/politica-de-cookies' }]} />
          <h1>Política de Cookies</h1>
          <p>Quais cookies e tecnologias semelhantes este site utiliza e como você pode controlá-los.</p>
        </div>
      </section>
      <section className="section">
        <div className="container prose policy">
          <p className="policy-updated">Última atualização: {POLICIES_UPDATED_AT}</p>

          <h2>1. O que são cookies</h2>
          <p>
            Cookies são pequenos arquivos que um site grava no seu navegador para lembrar informações sobre a sua visita. Usamos
            também o armazenamento local do navegador (localStorage), que funciona de forma semelhante. Neste texto, chamamos
            ambos de cookies.
          </p>

          <h2>2. Categorias utilizadas neste site</h2>

          <h3>Necessários (sempre ativos)</h3>
          <p>São indispensáveis para o funcionamento do site e não podem ser desativados.</p>
          <div className="policy-table-wrap">
            <table>
              <thead>
                <tr><th>Nome</th><th>Finalidade</th><th>Duração</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>everest_cookie_consent (armazenamento local)</td>
                  <td>Guarda as suas escolhas sobre cookies para que o aviso não apareça a cada visita.</td>
                  <td>Até você alterar ou apagar</td>
                </tr>
                <tr>
                  <td>everest_admin</td>
                  <td>Mantém o login dos administradores no painel interno. Não é gravado para visitantes do site.</td>
                  <td>Até 12 horas</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3>Conteúdo de terceiros (opcional)</h3>
          <p>
            Permitem exibir dentro do site conteúdos de outras empresas, que podem gravar seus próprios cookies. Ficam
            desativados até a sua autorização.
          </p>
          <ul>
            <li><strong>Google Maps</strong>: mapa com a localização da loja, na página inicial e na página de contato.</li>
            <li><strong>YouTube</strong>: vídeos de apresentação de alguns veículos.</li>
          </ul>
          <p>Sem essa autorização, você pode abrir o mapa ou o vídeo diretamente no site do Google ou do YouTube.</p>

          <h3>Análise (opcional)</h3>
          {hasAnalytics ? (
            <ul>
              {tools.filter((t) => t.category === 'analytics').map((t) => (
                <li key={t.name}><strong>{t.name}</strong>: {t.purpose}.</li>
              ))}
            </ul>
          ) : (
            <p>Atualmente o site não utiliza cookies de análise.</p>
          )}

          <h3>Marketing (opcional)</h3>
          {hasMarketing ? (
            <ul>
              {tools.filter((t) => t.category === 'marketing').map((t) => (
                <li key={t.name}><strong>{t.name}</strong>: {t.purpose}.</li>
              ))}
            </ul>
          ) : (
            <p>Atualmente o site não utiliza cookies de marketing ou publicidade.</p>
          )}

          <h2>3. Como gerenciar suas preferências</h2>
          <p>
            Na primeira visita, um aviso permite aceitar todos os cookies, rejeitar os opcionais ou personalizar cada categoria.
            Os cookies opcionais só são ativados depois da sua escolha. Você pode mudar de ideia a qualquer momento:
          </p>
          <p>
            <CookiePreferencesButton className="btn btn-dark" />
          </p>
          <p>
            Também é possível bloquear ou apagar cookies nas configurações do seu navegador. Bloquear cookies necessários pode
            afetar o funcionamento de algumas partes do site.
          </p>

          <h2>4. Como revogar o consentimento</h2>
          <p>
            Abra as <strong>Preferências de Cookies</strong> (botão acima ou link no rodapé de todas as páginas), desative as
            categorias desejadas e salve. A partir desse momento, os conteúdos e ferramentas daquela categoria deixam de ser
            carregados. Cookies de terceiros já gravados podem ser apagados nas configurações do navegador.
          </p>

          <h2>5. Mais informações</h2>
          <p>
            Para saber como tratamos dados pessoais, consulte a <Link href="/politica-de-privacidade">Política de Privacidade</Link>.
            Dúvidas podem ser enviadas pelos canais abaixo:
          </p>
          <PrivacyContact />
        </div>
      </section>
    </>
  );
}
