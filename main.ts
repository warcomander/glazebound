// GlazeBound entrypoint: hand the static game plus its screenshots to the
// grader output folder and describe them in dossier.json. The game itself
// needs no build step and makes no network requests.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(destination, { recursive: true });
cpSync(join(root, 'game'), join(destination, 'game'), { recursive: true });
const shotsSource = join(root, 'screenshots');
if (existsSync(shotsSource)) {
  mkdirSync(join(destination, 'screenshots'), { recursive: true });
  cpSync(shotsSource, join(destination, 'screenshots'), { recursive: true });
}
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log('GlazeBound dossier ready at', join(destination, 'dossier.json'));
