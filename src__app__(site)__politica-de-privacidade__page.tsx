import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ControllerInfo, PrivacyContact } from '@/components/PolicyBits';
import { activeTools, POLICIES_UPDATED_AT } from '@/config/tracking';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Política de Privacidade',
  description: 'Como a Everest Automóveis trata os dados pessoais de quem visita o site, conforme a LGPD.',
  path: '/politica-de-privacidade',
});

/**
 * Texto baseado nos recursos efetivamente presentes no site. A seção de
 * ferramentas de análise e publicidade se ajusta sozinha a src/config/tracking.ts.
 * Recomenda-se revisão jurídica antes da publicação definitiva.
 */
export default function PrivacyPolicyPage() {
  const tools = activeTools();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs items={[{ name: 'Política de Privacidade', href: '/politica-de-privacidade' }]} />
          <h1>Política de Privacidade</h1>
          <p>Como tratamos as informações de quem visita o site da Everest Automóveis, conforme a Lei nº 13.709/2018 (LGPD).</p>
        </div>
      </section>
      <section className="section">
        <div className="container prose policy">
          <p className="policy-updated">Última atualização: {POLICIES_UPDATED_AT}</p>

          <h2>1. Quem somos</h2>
          <ControllerInfo />

          <h2>2. Quais dados podem ser coletados</h2>
          <p>Este site não possui formulários de cadastro, de contato ou de envio de propostas. Os dados pessoais que podem ser tratados são:</p>
          <ul>
            <li>
              <strong>Dados técnicos de navegação</strong>: endereço IP, tipo de navegador e dispositivo, páginas acessadas e data e
              hora do acesso, registrados automaticamente pelos servidores de hospedagem para segurança e funcionamento do site.
            </li>
            <li>
              <strong>Dados que você nos envia pelo WhatsApp ou por telefone</strong>: nome, número de telefone e as informações
              que você decidir compartilhar na conversa, como o veículo de interesse.
            </li>
            <li>
              <strong>Preferências de cookies</strong>: a escolha feita no aviso de cookies, guardada no seu próprio navegador.
            </li>
          </ul>
          <p>Os campos de busca e os filtros do estoque não coletam dados pessoais; servem apenas para exibir os veículos.</p>

          <h2>3. Como usamos os dados enviados pelo WhatsApp</h2>
          <p>
            Ao clicar em um botão de WhatsApp, você é direcionado ao aplicativo com uma mensagem já preenchida, que pode incluir o
            veículo que você estava vendo. A mensagem só é enviada se você decidir enviá-la. As informações da conversa são usadas
            para:
          </p>
          <ul>
            <li>responder às suas dúvidas e prestar o atendimento solicitado;</li>
            <li>apresentar veículos, condições e agendar visitas, quando você pedir;</li>
            <li>cumprir obrigações legais e regulatórias relacionadas a uma eventual negociação.</li>
          </ul>
          <p>
            A base legal é a execução de procedimentos preliminares a um contrato a pedido do titular e o legítimo interesse no
            atendimento (art. 7º, V e IX, da LGPD). O WhatsApp é um serviço da Meta Platforms, que trata os dados da conversa
            conforme a sua própria política de privacidade.
          </p>
          <p>
            A participação na <strong>Comunidade Everest</strong>, grupo no WhatsApp divulgado no site, é voluntária. Nesse caso,
            seu nome e número ficam visíveis aos administradores do grupo e, conforme as configurações do WhatsApp, aos demais
            participantes. Você pode sair do grupo a qualquer momento.
          </p>

          <h2>4. Ferramentas de análise e publicidade</h2>
          {tools.length ? (
            <>
              <p>O site utiliza as ferramentas abaixo, que só são carregadas depois da sua autorização no aviso de cookies:</p>
              <ul>
                {tools.map((t) => (
                  <li key={t.name}>
                    <strong>{t.name}</strong> ({t.category === 'analytics' ? 'análise' : 'marketing'}): {t.purpose}.
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>
              Atualmente, o site <strong>não utiliza</strong> ferramentas de análise de audiência ou de publicidade, como Google
              Analytics, Google Ads, Google Tag Manager ou Meta Pixel. Caso alguma delas venha a ser adotada, esta política será
              atualizada e a ferramenta só será carregada após a sua autorização no aviso de cookies.
            </p>
          )}

          <h2>5. Conteúdos e serviços de terceiros</h2>
          <ul>
            <li>
              <strong>Google Maps</strong>: mapa com a localização da loja. Só é carregado se você permitir conteúdo de terceiros.
            </li>
            <li>
              <strong>YouTube</strong>: alguns vídeos de veículos podem ser exibidos pelo YouTube, também mediante permissão.
            </li>
            <li>
              <strong>Links para Instagram, TikTok e Facebook</strong>: ao clicar, você acessa o site dessas plataformas, que
              seguem suas próprias políticas.
            </li>
          </ul>

          <h2>6. Compartilhamento de dados</h2>
          <p>Não vendemos dados pessoais. O compartilhamento ocorre apenas quando necessário:</p>
          <ul>
            <li>com provedores de hospedagem e infraestrutura do site, para que ele funcione;</li>
            <li>com os serviços de terceiros descritos acima, quando você os utiliza ou autoriza;</li>
            <li>com instituições financeiras ou parceiros, somente se você solicitar uma simulação ou negociação que exija isso;</li>
            <li>com autoridades públicas, quando houver obrigação legal ou ordem judicial.</li>
          </ul>
          <p>
            Alguns desses fornecedores podem armazenar dados fora do Brasil. Nesses casos, a transferência segue as hipóteses
            previstas no art. 33 da LGPD.
          </p>

          <h2>7. Armazenamento, segurança e retenção</h2>
          <p>
            Adotamos medidas técnicas e administrativas para proteger os dados, como conexão segura (HTTPS), acesso restrito por
            senha às áreas administrativas e uso de fornecedores com práticas reconhecidas de segurança.
          </p>
          <p>
            Os dados são mantidos apenas pelo tempo necessário para as finalidades descritas, para o cumprimento de obrigações
            legais e para o exercício regular de direitos. Encerrada essa necessidade, são eliminados ou anonimizados. As
            preferências de cookies ficam no seu navegador até que você as altere ou apague.
          </p>

          <h2>8. Seus direitos</h2>
          <p>Conforme o art. 18 da LGPD, você pode solicitar a qualquer momento:</p>
          <ul>
            <li>confirmação da existência de tratamento e acesso aos seus dados;</li>
            <li>correção de dados incompletos, inexatos ou desatualizados;</li>
            <li>anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade;</li>
            <li>portabilidade dos dados a outro fornecedor;</li>
            <li>eliminação dos dados tratados com base no consentimento;</li>
            <li>informação sobre com quem seus dados foram compartilhados;</li>
            <li>informação sobre a possibilidade de não fornecer consentimento e suas consequências;</li>
            <li>revogação do consentimento.</li>
          </ul>
          <p>Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).</p>

          <h2>9. Cookies</h2>
          <p>
            Para saber quais cookies usamos e como gerenciar suas preferências, consulte a{' '}
            <Link href="/politica-de-cookies">Política de Cookies</Link>.
          </p>

          <h2>10. Canal de contato para privacidade</h2>
          <p>Para exercer seus direitos ou tirar dúvidas sobre esta política, fale conosco:</p>
          <PrivacyContact />

          <h2>11. Alterações desta política</h2>
          <p>
            Esta política pode ser atualizada para refletir mudanças no site ou na legislação. A data da última atualização fica
            sempre indicada no início da página.
          </p>
        </div>
      </section>
    </>
  );
}
