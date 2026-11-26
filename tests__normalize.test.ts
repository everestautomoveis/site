import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseFeed, idFromSlug } from '../src/lib/revendamais/normalize.ts';
import { formatSentence, formatModel, formatMake } from '../src/lib/revendamais/text.ts';
import { filterVehicles, sortVehicles, buildFacets, parseFilters } from '../src/lib/revendamais/query.ts';

const feed = JSON.parse(readFileSync(new URL('./fixtures/feed-sample.json', import.meta.url), 'utf8'));
const parsed = parseFeed(feed);

test('rejeita veículo incompleto e mantém os válidos', () => {
  assert.equal(parsed.vehicles.length, 2);
  assert.equal(parsed.rejected.length, 1);
});

test('mapeia campos reais do feed', () => {
  const v = parsed.vehicles[0];
  assert.equal(v.id, '8417400');
  assert.equal(v.name, 'Toyota Corolla');
  assert.equal(v.version, '2.0 Altis 16V Flex 4P Automático');
  assert.equal(v.yearLabel, '2017/2018');
  assert.equal(v.price, 101900);
  assert.equal(v.previousPrice, null);
  assert.equal(v.mileage, 132000);
  assert.equal(v.transmission, 'Automático');
  assert.equal(v.fuel, 'Flex');
  assert.equal(v.slug, 'toyota-corolla-2-0-altis-16v-flex-4p-automatico-8417400');
  assert.equal(idFromSlug(v.slug), '8417400');
  assert.equal(v.bodyType, 'Sedan');
});

test('placa e chassi nunca aparecem em campos públicos', () => {
  for (const v of parsed.vehicles) {
    const { raw, ...pub } = v;
    const text = JSON.stringify(pub).toLowerCase();
    assert.ok(!text.includes(String(raw.plate).toLowerCase()), 'placa vazou');
    if (raw.chassi) assert.ok(!text.includes(String(raw.chassi).toLowerCase()), 'chassi vazou');
    assert.ok(raw.plate, 'dado original preservado internamente');
  }
});

test('texto minúsculo sem acento ganha apresentação legível', () => {
  const v = parsed.vehicles[1];
  assert.equal(v.make, 'Volkswagen');
  assert.equal(v.model, 'T-Cross');
  assert.equal(v.version, '200 TSI Highline Automático');
  assert.deepEqual(v.options, ['Ar-condicionado', 'Direção hidráulica', 'Vidros elétricos', 'Câmera de ré']);
  assert.deepEqual(v.notes, ['Único dono', 'Revisões em dia']);
  assert.equal(v.mileage, null, 'km 1 = não informado');
  assert.equal(v.price, 124900);
  assert.equal(v.previousPrice, 129900);
  assert.equal(v.featured, true);
  assert.equal(v.color, 'Cinza');
});

test('exemplos do suporte Revenda Mais', () => {
  assert.equal(formatMake('volkswagen'), 'Volkswagen');
  assert.equal(formatSentence('ar condicionado'), 'Ar-condicionado');
  assert.equal(formatSentence('direcao hidraulica'), 'Direção hidráulica');
  assert.equal(formatSentence('unico dono'), 'Único dono');
  assert.equal(formatSentence('revisoes em dia'), 'Revisões em dia');
});

test('preserva siglas, códigos e textos já escritos corretamente', () => {
  assert.equal(formatModel('CHEV CRUZE LTZ NB AT'), 'Chev Cruze LTZ NB AT');
  assert.equal(formatModel('ARGO HGT 1.8 AT6 FLEX'), 'Argo HGT 1.8 AT6 Flex');
  assert.equal(formatModel('FREELANDER 2 SD4 S'), 'Freelander 2 SD4 S');
  assert.equal(formatModel('CB 250F TWISTER'), 'CB 250F Twister');
  assert.equal(formatSentence('IPVA PAGO'), 'IPVA pago');
  assert.equal(formatSentence('Veículo revisado na concessionária.'), 'Veículo revisado na concessionária.');
  assert.equal(formatSentence('ABS+EBD'), 'ABS+EBD');
  assert.equal(formatSentence('36.000KM'), '36.000KM');
  assert.equal(formatSentence('PRETO BORDÔ'), 'Preto bordô');
});

test('notas do Corolla: título de sistema vira frase, duplicatas de opcionais somem', () => {
  const v = parsed.vehicles[0];
  assert.ok(v.notes.includes('Manual do proprietário'));
  assert.ok(v.notes.includes('Veículo com revisões em dia,'));
  assert.ok(v.notes.includes('Opcionais: ar-condicionado, câmera de ré'));
  assert.ok(!v.notes.includes('Airbag'), 'duplicado com opcionais');
  assert.ok(v.options.includes('Airbag cortina'));
  assert.ok(v.options.includes('Bancos de couro'));
});

test('filtros e ordenação', () => {
  const all = parsed.vehicles;
  assert.equal(filterVehicles(all, parseFilters({ marca: 'toyota' })).length, 1);
  assert.equal(filterVehicles(all, parseFilters({ preco: '100000-150000' })).length, 2);
  assert.equal(filterVehicles(all, parseFilters({ preco: '-110000' })).length, 1);
  assert.equal(filterVehicles(all, parseFilters({ cambio: 'automatico', ano_min: '2020' })).length, 1);
  assert.equal(filterVehicles(all, parseFilters({ q: 'corolla altis' })).length, 1);
  assert.equal(sortVehicles(all, 'menor-preco')[0].id, '8417400');
  assert.equal(sortVehicles(all, 'relevancia')[0].id, '9000001');
  const f = buildFacets(all, parseFilters({ marca: 'toyota' }));
  assert.equal(f.marcas.length, 2, 'marca ignora o próprio filtro');
  assert.equal(f.modelos.length, 1);
});

test('versão sem repetir marca e modelo base', async () => {
  const { versionFrom } = await import('../src/lib/revendamais/normalize.ts');
  assert.equal(versionFrom('CHEV CRUZE LTZ NB AT', 'CRUZE', 'CHEVROLET'), 'LTZ NB AT');
  assert.equal(versionFrom('HR-V EXL 1.8 CVT FLEX', 'HRV', 'HONDA'), 'EXL 1.8 CVT FLEX');
  assert.equal(versionFrom('COROLLA 2.0 ALTIS', 'COROLLA', 'TOYOTA'), '2.0 ALTIS');
  assert.equal(versionFrom('314CDISTREET F', '314CDISTREET F', 'MERCEDES-BENZ'), '');
  assert.equal(versionFrom('SW4 3.0 SRV', 'HILUX', 'TOYOTA'), 'SW4 3.0 SRV');
  assert.equal(formatModel('UP'), 'up!');
  assert.equal(formatModel('125 FAN'), '125 Fan');
  assert.equal(formatSentence('Abs'), 'ABS');
  assert.equal(formatSentence('4 PNEUS NOVOS'), '4 pneus novos');
});

test('mensagens do WhatsApp', async () => {
  const { vehicleMessage, whatsappUrl, GENERAL_MESSAGE } = await import('../src/config/whatsapp.ts');
  assert.equal(
    vehicleMessage({ make: 'Toyota', model: 'Corolla', version: '2.0 XEI', year: 2020 }),
    'Olá! Vim pelo site da Everest Automóveis e gostaria de saber mais informações sobre o Toyota Corolla 2.0 XEI, ano 2020.',
  );
  assert.equal(
    vehicleMessage({ make: 'Honda', model: 'CG', version: '', year: null }),
    'Olá! Vim pelo site da Everest Automóveis e gostaria de saber mais informações sobre o Honda CG.',
  );
  const v = parsed.vehicles[0];
  const url = whatsappUrl(vehicleMessage({ make: v.make, model: v.model, version: v.version, year: v.year }))!;
  assert.match(url, /^https:\/\/wa\.me\/554133761919\?text=/);
  assert.equal(decodeURIComponent(url.split('text=')[1]), 'Olá! Vim pelo site da Everest Automóveis e gostaria de saber mais informações sobre o Toyota Corolla 2.0 Altis 16V Flex 4P Automático, ano 2018.');
  assert.equal(decodeURIComponent(whatsappUrl()!.split('text=')[1]), GENERAL_MESSAGE);
});

test('fotos: 1440 px para galeria e 640 px para miniaturas, na mesma ordem', () => {
  const v = parsed.vehicles[0];
  assert.deepEqual(v.images, ['https://s3.carro57.com.br/FC/4143/8417400_2_W_08b43dbdb7.jpeg']);
  assert.deepEqual(v.thumbs, ['https://s3.carro57.com.br/FC/4143/8417400_2_G_08b43dbdb7.jpeg']);
  const cardImg = (v.thumbs[0] ?? v.images[0]);
  assert.match(cardImg, /_G_/);
  // sem versão 1440, usa a lista disponível nas duas posições
  const solo = parseFeed({ vehicles: [{ vehicle_id: 1, make: 'FIAT', model: 'UNO', price: '1000', images: ['https://x.com/a_G_1.jpeg'] }] }).vehicles[0];
  assert.deepEqual(solo.images, solo.thumbs);
});
