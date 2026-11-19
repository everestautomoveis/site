// Recria a estrutura de pastas do projeto antes do build.
// Os arquivos foram enviados soltos, com o caminho no nome, separado por "__".
// Ex.: "public__brand__everest-logo.webp" vira "public/brand/everest-logo.webp".
// Pode rodar mais de uma vez sem problema.
import { readdirSync, mkdirSync, renameSync } from 'node:fs';
import { dirname, join } from 'node:path';

let moved = 0;
for (const name of readdirSync('.')) {
  if (!name.includes('__')) continue;
  const target = join(...name.split('__'));
  mkdirSync(dirname(target), { recursive: true });
  renameSync(name, target);
  moved++;
}
console.log(`[restaurar-pastas] ${moved} arquivo(s) organizado(s) nas pastas.`);
