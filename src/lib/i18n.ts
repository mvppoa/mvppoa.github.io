export type Lang = 'en' | 'pt';

export const htmlLang: Record<Lang, string> = { en: 'en', pt: 'pt-BR' };

export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'pt' : 'en');

export const paths = {
  home: { en: '/', pt: '/pt/' },
  blog: { en: '/blog/', pt: '/pt/blog/' },
  projects: { en: '/projects/', pt: '/pt/projetos/' },
  resume: { en: '/resume/', pt: '/pt/curriculo/' },
  // /feed.xml has carried the Portuguese posts since 2018, so it stays Portuguese.
  feed: { en: '/feed-en.xml', pt: '/feed.xml' },
} satisfies Record<string, Record<Lang, string>>;

export type Section = 'blog' | 'projects' | 'resume';

export const links = {
  github: 'https://github.com/mvppoa',
  linkedin: 'https://www.linkedin.com/in/marcelo-fachinelli-51b89121/',
};

export const formatDate = (date: Date, lang: Lang) =>
  date.toLocaleDateString(lang === 'en' ? 'en-US' : 'pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

const en = {
  siteDescription:
    'Marcelo Fachinelli is a software engineer who ships with AI. Projects, a resume and a weekly blog in English and Portuguese.',
  skip: 'Skip to content',
  menu: 'Main menu',
  switchTo: 'Português',
  nav: { blog: 'Blog', projects: 'Projects', resume: 'Resume' },
  footer: { feed: 'RSS feed', about: 'About (in Portuguese)' },
  home: {
    title: 'I cook software.',
    lead: "I'm Marcelo, a software engineer who ships with AI. I love putting something good in front of people and watching their faces.",
    rail: 'What is on the menu',
    blogEmpty: 'The first post is in the oven',
    blogNote: 'A new post every week',
    projectNote: 'Historical journeys, day by day on old maps',
    resumeTitle: 'Still being plated',
    resumeNote: 'My work history is on LinkedIn for now',
    open: { blog: 'Read the blog', projects: 'See the projects', resume: 'Open the resume' },
    latest: 'Fresh from the blog',
    all: 'All posts',
  },
  blog: {
    title: 'Blog',
    lead: 'What I cooked this week, what it cost, and what I burnt along the way.',
    empty: 'The first post in English is in the oven.',
    emptyLink: 'Read the older posts in Portuguese',
    by: 'By Marcelo Fachinelli',
    minutes: 'min read',
    draft: 'Draft',
    more: 'More from the blog',
    categories: { kitchen: 'Behind the pass', ai: 'AI', devops: 'DevOps' },
  },
  projects: {
    title: 'Projects',
    lead: 'Things I built, and what each one taught me.',
    soon: 'In the oven',
    archfind:
      'ArchFind follows historical figures day by day across old and modern maps, using documents from the period to work out the routes they probably took.',
  },
  resume: {
    title: 'Resume',
    lead: 'Marcelo Fachinelli, software engineer who ships with AI.',
    soon: 'The full resume is still being plated. Until it is served here, my work history is on LinkedIn and my code is on GitHub.',
  },
  notFound: { title: 'This dish is off the menu', lead: 'There is no page at this address.', home: 'Back to the start' },
};

const pt: typeof en = {
  siteDescription:
    'Marcelo Fachinelli é engenheiro de software e entrega com IA. Projetos, currículo e um blog semanal em português e inglês.',
  skip: 'Pular para o conteúdo',
  menu: 'Menu principal',
  switchTo: 'English',
  nav: { blog: 'Blog', projects: 'Projetos', resume: 'Currículo' },
  footer: { feed: 'Feed RSS', about: 'Sobre' },
  home: {
    title: 'Eu cozinho software.',
    lead: 'Sou o Marcelo, engenheiro de software que entrega com IA. Adoro colocar algo bom na frente das pessoas e ver a cara que elas fazem.',
    rail: 'O que tem no cardápio',
    blogEmpty: 'O primeiro post está no forno',
    blogNote: 'Post novo toda semana',
    projectNote: 'Viagens históricas, dia a dia em mapas antigos',
    resumeTitle: 'Sendo empratado',
    resumeNote: 'Por enquanto, meu histórico está no LinkedIn',
    open: { blog: 'Ler o blog', projects: 'Ver os projetos', resume: 'Abrir o currículo' },
    latest: 'Saindo do forno',
    all: 'Todos os posts',
  },
  blog: {
    title: 'Blog',
    lead: 'O que cozinhei nesta semana, quanto custou e o que queimei no caminho.',
    empty: 'O primeiro post está no forno.',
    emptyLink: 'Ler os posts em inglês',
    by: 'Por Marcelo Fachinelli',
    minutes: 'min de leitura',
    draft: 'Rascunho',
    more: 'Mais do blog',
    categories: { kitchen: 'Bastidores', ai: 'IA', devops: 'DevOps' },
  },
  projects: {
    title: 'Projetos',
    lead: 'O que eu construí e o que cada projeto me ensinou.',
    soon: 'No forno',
    archfind:
      'O ArchFind acompanha figuras históricas dia a dia em mapas antigos e modernos, usando documentos da época para descobrir os caminhos que elas provavelmente fizeram.',
  },
  resume: {
    title: 'Currículo',
    lead: 'Marcelo Fachinelli, engenheiro de software que entrega com IA.',
    soon: 'O currículo completo ainda está sendo empratado. Enquanto ele não chega aqui, meu histórico profissional está no LinkedIn e meu código, no GitHub.',
  },
  notFound: { title: 'Este prato saiu do cardápio', lead: 'Não existe página neste endereço.', home: 'Voltar ao início' },
};

export const strings: Record<Lang, typeof en> = { en, pt };
