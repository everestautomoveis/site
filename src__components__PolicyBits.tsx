import { formatCnpj, formatPhone, fullAddress, privacy, site, whatsappLink } from '@/config/site';

/** Identificação do controlador, só com dados confirmados. */
export function ControllerInfo() {
  return (
    <p>
      O site é mantido por <strong>{privacy.legalName || site.legalName}</strong>, inscrita no CNPJ {formatCnpj(site.cnpj)}, com
      endereço em {fullAddress()}, CEP {site.address.zip.replace(/^(\d{5})(\d{3})$/, '$1-$2')}, que atua como controladora
      dos dados pessoais tratados por meio deste site.
    </p>
  );
}

/** Canais para solicitações de privacidade. */
export function PrivacyContact() {
  const wa = whatsappLink('Olá! Gostaria de fazer uma solicitação sobre meus dados pessoais (LGPD).');
  return (
    <ul>
      {privacy.dpoName ? <li>Encarregado pelo tratamento de dados: {privacy.dpoName}</li> : null}
      {privacy.email ? (
        <li>
          E-mail: <a href={`mailto:${privacy.email}`}>{privacy.email}</a>
        </li>
      ) : null}
      {wa ? (
        <li>
          WhatsApp: <a href={wa} target="_blank" rel="noopener noreferrer">{formatPhone(site.phone)}</a>
        </li>
      ) : null}
      {site.phone ? <li>Telefone: {formatPhone(site.phone)}</li> : null}
      <li>Presencialmente ou por correspondência: {fullAddress()}</li>
    </ul>
  );
}
