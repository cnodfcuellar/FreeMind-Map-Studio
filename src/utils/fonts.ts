// Carga local 100% offline de tipografías libres (SIL OFL 1.1 / Apache 2.0) — subconjunto latin
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-600.css';
import '@fontsource/source-sans-3/latin-700.css';
import '@fontsource/source-serif-4/latin-400.css';
import '@fontsource/source-serif-4/latin-600.css';
import '@fontsource/source-serif-4/latin-700.css';
import '@fontsource/source-code-pro/latin-400.css';
import '@fontsource/source-code-pro/latin-600.css';
import '@fontsource/source-code-pro/latin-700.css';
import '@fontsource/tinos/latin-400.css';
import '@fontsource/tinos/latin-700.css';
import '@fontsource/special-elite/latin-400.css';
import '@fontsource/comic-neue/latin-400.css';
import '@fontsource/comic-neue/latin-700.css';
import '@fontsource/bangers/latin-400.css';
import '@fontsource/dancing-script/latin-400.css';
import '@fontsource/dancing-script/latin-700.css';
import '@fontsource/caveat/latin-400.css';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/orbitron/latin-400.css';
import '@fontsource/orbitron/latin-700.css';
import '@fontsource/vt323/latin-400.css';
import '@fontsource/inconsolata/latin-400.css';
import '@fontsource/inconsolata/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-700.css';
import '@fontsource/unifrakturmaguntia/latin-400.css';
import '@fontsource/pirata-one/latin-400.css';

export interface FontOption {
  id: string;
  name: string;
  family: string;
  category: string;
  license: 'SIL OFL 1.1' | 'Apache 2.0';
  sourceRepo: string;
  sourceUrl: string;
}

export const FONT_CATALOG: FontOption[] = [
  { id: 'plus-jakarta-sans', name: 'Plus Jakarta Sans', family: "'Plus Jakarta Sans', sans-serif", category: 'Moderna', license: 'SIL OFL 1.1', sourceRepo: 'tokotype/PlusJakartaSans', sourceUrl: 'https://github.com/tokotype/PlusJakartaSans' },
  { id: 'source-sans-3', name: 'Source Sans 3', family: "'Source Sans 3', sans-serif", category: 'Adobe Sans', license: 'SIL OFL 1.1', sourceRepo: 'adobe-fonts/source-sans', sourceUrl: 'https://github.com/adobe-fonts/source-sans' },
  { id: 'source-serif-4', name: 'Source Serif 4', family: "'Source Serif 4', serif", category: 'Adobe Serif', license: 'SIL OFL 1.1', sourceRepo: 'adobe-fonts/source-serif', sourceUrl: 'https://github.com/adobe-fonts/source-serif' },
  { id: 'source-code-pro', name: 'Source Code Pro', family: "'Source Code Pro', monospace", category: 'Adobe Código', license: 'SIL OFL 1.1', sourceRepo: 'adobe-fonts/source-code-pro', sourceUrl: 'https://github.com/adobe-fonts/source-code-pro' },
  { id: 'jetbrains-mono', name: 'JetBrains Mono', family: "'JetBrains Mono', monospace", category: 'Código', license: 'SIL OFL 1.1', sourceRepo: 'JetBrains/JetBrainsMono', sourceUrl: 'https://github.com/JetBrains/JetBrainsMono' },
  { id: 'tinos', name: 'Tinos', family: "'Tinos', serif", category: 'Times', license: 'Apache 2.0', sourceRepo: 'google/fonts', sourceUrl: 'https://github.com/google/fonts/tree/main/apache/tinos' },
  { id: 'special-elite', name: 'Special Elite', family: "'Special Elite', monospace", category: 'Máquina', license: 'Apache 2.0', sourceRepo: 'google/fonts', sourceUrl: 'https://github.com/google/fonts/tree/main/apache/specialelite' },
  { id: 'comic-neue', name: 'Comic Neue', family: "'Comic Neue', cursive, sans-serif", category: 'Cómic', license: 'SIL OFL 1.1', sourceRepo: 'crozynski/comicneue', sourceUrl: 'https://github.com/crozynski/comicneue' },
  { id: 'bangers', name: 'Bangers', family: "'Bangers', display, sans-serif", category: 'Cómic Título', license: 'SIL OFL 1.1', sourceRepo: 'google/fonts', sourceUrl: 'https://github.com/google/fonts/tree/main/ofl/bangers' },
  { id: 'dancing-script', name: 'Dancing Script', family: "'Dancing Script', cursive", category: 'Cursiva', license: 'SIL OFL 1.1', sourceRepo: 'impallari/DancingScript', sourceUrl: 'https://github.com/impallari/DancingScript' },
  { id: 'caveat', name: 'Caveat', family: "'Caveat', cursive", category: 'Manuscrita', license: 'SIL OFL 1.1', sourceRepo: 'impallari/Caveat', sourceUrl: 'https://github.com/impallari/Caveat' },
  { id: 'orbitron', name: 'Orbitron', family: "'Orbitron', sans-serif", category: 'LED', license: 'SIL OFL 1.1', sourceRepo: 'theleagueof/orbitron', sourceUrl: 'https://github.com/theleagueof/orbitron' },
  { id: 'vt323', name: 'VT323', family: "'VT323', monospace", category: 'Digital', license: 'SIL OFL 1.1', sourceRepo: 'phoikoi/VT323', sourceUrl: 'https://github.com/phoikoi/VT323' },
  { id: 'inconsolata', name: 'Inconsolata', family: "'Inconsolata', monospace", category: 'Consolas', license: 'SIL OFL 1.1', sourceRepo: 'googlefonts/Inconsolata', sourceUrl: 'https://github.com/googlefonts/Inconsolata' },
  { id: 'ibm-plex-mono', name: 'IBM Plex Mono', family: "'IBM Plex Mono', monospace", category: 'Mono', license: 'SIL OFL 1.1', sourceRepo: 'IBM/plex', sourceUrl: 'https://github.com/IBM/plex' },
  { id: 'unifraktur-maguntia', name: 'UnifrakturMaguntia', family: "'UnifrakturMaguntia', serif", category: 'Gótica', license: 'SIL OFL 1.1', sourceRepo: 'google/fonts', sourceUrl: 'https://github.com/google/fonts/tree/main/ofl/unifrakturmaguntia' },
  { id: 'pirata-one', name: 'Pirata One', family: "'Pirata One', serif", category: 'Gótica Mod.', license: 'SIL OFL 1.1', sourceRepo: 'rfuenzalida/Pirata', sourceUrl: 'https://github.com/rfuenzalida/Pirata' },
  { id: 'dseg14-classic', name: 'DSEG14 Classic', family: "'DSEG14 Classic', monospace", category: 'Reloj LCD', license: 'SIL OFL 1.1', sourceRepo: 'keshikan/DSEG', sourceUrl: 'https://github.com/keshikan/DSEG' },
];
