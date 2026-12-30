// Plain-text versions of the pages for AI agents, built from the same content visitors see.
// The format is described at https://llmstxt.org.
import { formatDate, htmlLang, links, otherLang, paths, strings, type Lang } from './i18n';
import { getPosts, getTranslation, langOf, urlOf, type Post } from './posts';
import { projects } from './projects';
import { education, formatMonth, languages, profile, roles, skills } from './resume';

const absolute = (path: string) => new URL(path, import.meta.env.SITE).href;

/** Where the Markdown version of a page is: /resume/ has /resume/index.md, and /post.html has /post.md. */
export const markdownPath = (path: string) =>
  path.endsWith('/') ? `${path}index.md` : path.replace(/\.html$/, '.md');

export const indexPath = { en: '/llms.txt', pt: '/pt/llms.txt' } satisfies Record<Lang, string>;

const words = {
  en: {
    page: 'Web page',
    other: 'In Portuguese',
    skills: 'Skills',
    resumeNote: 'every role since 2006, skills, education and languages',
    contact: 'Profiles',
    more: 'More',
    pdf: 'Resume as a PDF',
    source: 'Source code of this site',
    index: 'This index in Portuguese',
    feed: 'RSS feed',
  },
  pt: {
    page: 'Página',
    other: 'Em inglês',
    skills: 'Habilidades',
    resumeNote: 'todos os cargos desde 2006, habilidades, formação e idiomas',
    contact: 'Perfis',
    more: 'Mais',
    pdf: 'Currículo em PDF',
    source: 'Código-fonte deste site',
    index: 'Este índice em inglês',
    feed: 'Feed RSS',
  },
} satisfies Record<Lang, Record<string, string>>;

const link = (name: string, path: string, note?: string) =>
  `- [${name}](${absolute(path)})${note ? `: ${note}` : ''}`;

/** The llms.txt of one language: who this is, and where to read the rest. */
export async function siteIndex(lang: Lang): Promise<string> {
  const t = strings[lang];
  const w = words[lang];
  const posts = (await getPosts(lang)).map((post) =>
    link(
      post.data.title,
      markdownPath(urlOf(post)),
      [post.data.date && formatDate(post.data.date, lang), post.data.description].filter(Boolean).join('. '),
    ),
  );
  const projectLinks = projects.map(({ name, url, summary, note }) =>
    link(name, url, `${summary[lang]} ${note[lang]}`),
  );
  return [
    '# Marcelo Fachinelli',
    `> ${t.siteDescription}`,
    ...profile.summary.map((text) => text[lang]),
    `## ${t.resume.title}`,
    link(t.resume.title, markdownPath(paths.resume[lang]), w.resumeNote),
    `## ${t.projects.title}`,
    projectLinks.join('\n'),
    ...(posts.length ? [`## ${t.blog.title}`, posts.join('\n')] : []),
    `## ${w.contact}`,
    [link('LinkedIn', links.linkedin), link('GitHub', links.github)].join('\n'),
    `## ${w.more}`,
    [
      link(w.pdf, t.resume.pdf),
      link(w.source, links.source),
      link(w.feed, paths.feed[lang]),
      link(w.index, indexPath[otherLang(lang)]),
    ].join('\n'),
  ].join('\n\n');
}

export function resume(lang: Lang): string {
  const t = strings[lang].resume;
  const w = words[lang];
  const months = (start: string, end?: string) =>
    `${formatMonth(start, lang)} – ${end ? formatMonth(end, lang) : t.present}`;
  return [
    '# Marcelo Fachinelli',
    `> ${profile.headline[lang]}`,
    [
      `- ${profile.place[lang]}`,
      `- LinkedIn: ${links.linkedin}`,
      `- GitHub: ${links.github}`,
      `- ${w.page}: ${absolute(paths.resume[lang])}`,
      `- PDF: ${absolute(t.pdf)}`,
      `- ${w.other}: ${absolute(markdownPath(paths.resume[otherLang(lang)]))}`,
    ].join('\n'),
    `## ${t.about}`,
    ...profile.summary.map((text) => text[lang]),
    `## ${t.experience}`,
    ...roles.flatMap((role) => [
      `### ${role.title[lang]}, ${role.company}`,
      `${months(role.start, role.end)}. ${role.place[lang]}.`,
      role.summary[lang],
      ...(role.points ? [role.points.map((point) => `- ${point[lang]}`).join('\n')] : []),
      `${w.skills}: ${role.skills.map((id) => skills[id][lang]).join(', ')}.`,
    ]),
    `## ${t.education}`,
    education.map(({ title, school, when }) => `- ${title[lang]}, ${school}, ${when}`).join('\n'),
    `## ${t.languages}`,
    languages.map(({ name, level }) => `- ${name[lang]}: ${level[lang]}`).join('\n'),
  ].join('\n\n');
}

export async function article(post: Post): Promise<string> {
  const lang = langOf(post);
  const w = words[lang];
  const { title, description, date } = post.data;
  const translation = await getTranslation(post);
  return [
    `# ${title}`,
    `> ${description}`,
    [
      `- ${strings[lang].blog.by}${date ? `, ${formatDate(date, lang)}` : ''}`,
      `- ${w.page}: ${absolute(urlOf(post))}`,
      ...(translation ? [`- ${w.other}: ${absolute(markdownPath(urlOf(translation)))}`] : []),
    ].join('\n'),
    (post.body ?? '').trim().replace(/\]\(\//g, `](${absolute('/')}`),
  ].join('\n\n');
}

export const respond = (text: string, lang: Lang, type = 'text/markdown') =>
  new Response(`${text}\n`, {
    headers: { 'Content-Type': `${type}; charset=utf-8`, 'Content-Language': htmlLang[lang] },
  });
