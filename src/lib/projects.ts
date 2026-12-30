// The projects on the projects page, newest first. The home page names the first one,
// and llms.txt lists them all.
import type { Text } from './resume';

export interface Project {
  name: string;
  /** Where it runs. Projects published from their own repository are outside this site's build. */
  url: string;
  image: { src: string; width: number; height: number; alt: Text };
  kind: Text;
  summary: Text;
  /** What a visitor should know before relying on it. */
  note: Text;
  open: Text;
}

export const projects: Project[] = [
  {
    name: 'Archeology Mapper',
    url: '/archfind/',
    image: {
      src: '/archfind/preview.jpg',
      width: 1200,
      height: 630,
      alt: {
        en: 'World map with the travels of historical figures drawn on it',
        pt: 'Mapa-múndi com as viagens de figuras históricas traçadas',
      },
    },
    kind: { en: 'Interactive map', pt: 'Mapa interativo' },
    summary: {
      en: 'Follow kings, explorers and thinkers from birth to death on the map. Each place comes with its source, and the map also shows likely routes and areas where finds may still lie.',
      pt: 'Acompanhe reis, exploradores e pensadores no mapa, do nascimento à morte. Cada lugar vem com a sua fonte, e o mapa também mostra rotas prováveis e áreas onde ainda pode haver achados.',
    },
    note: {
      en: 'Many routes are estimates, and the possible finds are leads to check, not confirmed sites.',
      pt: 'Muitas rotas são estimativas, e os possíveis achados são pistas a verificar, não sítios confirmados.',
    },
    open: { en: 'Open the map', pt: 'Abrir o mapa' },
  },
];
