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
  linkedin: 'https://www.linkedin.com/in/marcelofachinelli/',
};

export const formatDate = (date: Date, lang: Lang) =>
  date.toLocaleDateString(lang === 'en' ? 'en-US' : 'pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

const en = {
  /** Follows the name in the title of the home page. */
  tagline: 'Software engineer who ships with AI',
  siteDescription:
    'Marcelo Fachinelli is a software engineer who ships with AI. Projects, a resume and a weekly blog in English and Portuguese.',
  skip: 'Skip to content',
  menu: 'Main menu',
  switchTo: 'Português',
  nav: { blog: 'Blog', projects: 'Projects', resume: 'Resume' },
  footer: { feed: 'RSS feed', agents: 'For AI agents', about: 'About (in Portuguese)' },
  home: {
    rail: 'More on this site',
    blogEmpty: 'The first post is coming soon',
    blogNote: 'A new post every week',
    projectsTitle: 'The first one is on its way',
    projectsNote: 'Things I build, and what each one teaches me',
    resumeTitle: 'Shipping production software since 2006',
    resumeNote: 'High-traffic backends, low-latency systems and AI agents',
    open: { blog: 'Read the blog', projects: 'See the projects', resume: 'Open the resume' },
    latest: 'Latest from the blog',
    all: 'All posts',
  },
  blog: {
    title: 'Blog',
    seo: {
      title: 'Blog about building software with AI',
      description:
        'A weekly blog by Marcelo Fachinelli about building software with AI: what I am building, how I build it, and what I learn along the way.',
    },
    lead: 'What I am building, how I build it, and what I learn along the way.',
    empty: 'The first post in English is on its way.',
    emptyLink: 'Read the older posts in Portuguese',
    by: 'By Marcelo Fachinelli',
    minutes: 'min read',
    draft: 'Draft',
    more: 'More from the blog',
    categories: { ai: 'AI', devops: 'DevOps' },
  },
  projects: {
    title: 'Projects',
    seo: {
      title: 'Software projects',
      description:
        'Software projects by Marcelo Fachinelli, a software engineer who ships with AI, and what each one teaches me.',
    },
    lead: 'Things I build, and what each one teaches me.',
    soon: 'The first project is on its way.',
  },
  resume: {
    title: 'Resume',
    seo: {
      title: 'Senior software engineer resume',
      description:
        'Resume of Marcelo Fachinelli, a senior software engineer in England: Java, Spring, Kafka, AWS, low-latency systems and AI agents. In production since 2006.',
    },
    pdf: '/marcelo-fachinelli-resume.pdf',
    download: 'Download the PDF',
    about: 'Summary',
    experience: 'Experience',
    filter: 'Pick a skill to see where I used it',
    every: 'Showing every role',
    some: 'Used in {n} of {total} roles',
    present: 'Present',
    education: 'Education',
    languages: 'Languages',
  },
  notFound: { title: 'Page not found', lead: 'There is no page at this address.', home: 'Back to the start' },
};

const pt: typeof en = {
  tagline: 'Engenheiro de software que entrega com IA',
  siteDescription:
    'Marcelo Fachinelli é engenheiro de software e entrega com IA. Projetos, currículo e um blog semanal em português e inglês.',
  skip: 'Pular para o conteúdo',
  menu: 'Menu principal',
  switchTo: 'English',
  nav: { blog: 'Blog', projects: 'Projetos', resume: 'Currículo' },
  footer: { feed: 'Feed RSS', agents: 'Para agentes de IA', about: 'Sobre' },
  home: {
    rail: 'Mais neste site',
    blogEmpty: 'O primeiro post chega em breve',
    blogNote: 'Post novo toda semana',
    projectsTitle: 'O primeiro está a caminho',
    projectsNote: 'O que eu construo e o que cada projeto me ensina',
    resumeTitle: 'Software em produção desde 2006',
    resumeNote: 'Backends de alto tráfego, sistemas de baixa latência e agentes de IA',
    open: { blog: 'Ler o blog', projects: 'Ver os projetos', resume: 'Abrir o currículo' },
    latest: 'Últimos posts',
    all: 'Todos os posts',
  },
  blog: {
    title: 'Blog',
    seo: {
      title: 'Blog sobre criar software com IA',
      description:
        'Blog semanal de Marcelo Fachinelli sobre criar software com IA: o que estou construindo, como construo e o que aprendo no caminho.',
    },
    lead: 'O que estou construindo, como construo e o que aprendo no caminho.',
    empty: 'O primeiro post está a caminho.',
    emptyLink: 'Ler os posts em inglês',
    by: 'Por Marcelo Fachinelli',
    minutes: 'min de leitura',
    draft: 'Rascunho',
    more: 'Mais do blog',
    categories: { ai: 'IA', devops: 'DevOps' },
  },
  projects: {
    title: 'Projetos',
    seo: {
      title: 'Projetos de software',
      description:
        'Projetos de software de Marcelo Fachinelli, engenheiro de software que entrega com IA, e o que cada um me ensina.',
    },
    lead: 'O que eu construo e o que cada projeto me ensina.',
    soon: 'O primeiro projeto está a caminho.',
  },
  resume: {
    title: 'Currículo',
    seo: {
      title: 'Currículo de engenheiro de software sênior',
      description:
        'Currículo de Marcelo Fachinelli, engenheiro de software sênior na Inglaterra: Java, Spring, Kafka, AWS, baixa latência e agentes de IA. Desde 2006.',
    },
    pdf: '/marcelo-fachinelli-curriculo.pdf',
    download: 'Baixar o PDF',
    about: 'Resumo',
    experience: 'Experiência',
    filter: 'Escolha uma habilidade para ver onde a usei',
    every: 'Mostrando todos os cargos',
    some: 'Usada em {n} de {total} cargos',
    present: 'Atual',
    education: 'Formação',
    languages: 'Idiomas',
  },
  notFound: { title: 'Página não encontrada', lead: 'Não existe página neste endereço.', home: 'Voltar ao início' },
};

export const strings: Record<Lang, typeof en> = { en, pt };
