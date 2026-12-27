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
  source: 'https://github.com/mvppoa/mvppoa.github.io',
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
    rail: 'More on this site',
    blogEmpty: 'The first post is coming soon',
    blogNote: 'A new post every week',
    projectsTitle: 'The first one is on its way',
    projectsNote: 'Things I build, and what each one teaches me',
    resumeTitle: 'Full resume coming soon',
    resumeNote: 'My work history is on LinkedIn for now',
    open: { blog: 'Read the blog', projects: 'See the projects', resume: 'Open the resume' },
    latest: 'Latest from the blog',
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
    lead: 'Things I build, and what each one teaches me.',
    soon: 'The first project is on its way.',
  },
  resume: {
    title: 'Resume',
    lead: 'Marcelo Fachinelli, software engineer who ships with AI.',
    soon: 'The full resume is coming soon. Until then, my work history is on LinkedIn and my code is on GitHub.',
  },
  notFound: { title: 'Page not found', lead: 'There is no page at this address.', home: 'Back to the start' },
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
    rail: 'Mais neste site',
    blogEmpty: 'O primeiro post chega em breve',
    blogNote: 'Post novo toda semana',
    projectsTitle: 'O primeiro está a caminho',
    projectsNote: 'O que eu construo e o que cada projeto me ensina',
    resumeTitle: 'Currículo completo em breve',
    resumeNote: 'Por enquanto, meu histórico está no LinkedIn',
    open: { blog: 'Ler o blog', projects: 'Ver os projetos', resume: 'Abrir o currículo' },
    latest: 'Últimos posts',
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
    lead: 'O que eu construo e o que cada projeto me ensina.',
    soon: 'O primeiro projeto está a caminho.',
  },
  resume: {
    title: 'Currículo',
    lead: 'Marcelo Fachinelli, engenheiro de software que entrega com IA.',
    soon: 'O currículo completo chega em breve. Até lá, meu histórico profissional está no LinkedIn e meu código, no GitHub.',
  },
  notFound: { title: 'Página não encontrada', lead: 'Não existe página neste endereço.', home: 'Voltar ao início' },
};

export const strings: Record<Lang, typeof en> = { en, pt };
