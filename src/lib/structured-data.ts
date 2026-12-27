// schema.org descriptions of the pages, which search engines read to know who and what they are about.
import { htmlLang, links, paths, strings, type Lang } from './i18n';
import { coverImage, langOf, urlOf, type Post } from './posts';
import { languages, roles, skills } from './resume';

const absolute = (path: string) => new URL(path, import.meta.env.SITE).href;
const context = 'https://schema.org';
/** The same id on every page tells search engines it is one person. */
const personId = absolute('/#person');

function person(lang: Lang) {
  const job = roles.find((role) => !role.end);
  return {
    '@type': 'Person',
    '@id': personId,
    name: 'Marcelo Fachinelli',
    url: absolute(paths.home[lang]),
    description: strings[lang].tagline,
    ...(job && { jobTitle: job.title[lang], worksFor: { '@type': 'Organization', name: job.company } }),
    knowsAbout: Object.values(skills).map((skill) => skill[lang]),
    knowsLanguage: languages.map(({ name }) => name[lang]),
    sameAs: [links.linkedin, links.github],
  };
}

export const website = (lang: Lang) => ({
  '@context': context,
  '@type': 'WebSite',
  name: 'Marcelo Fachinelli',
  url: absolute(paths.home[lang]),
  description: strings[lang].siteDescription,
  inLanguage: htmlLang[lang],
  author: person(lang),
});

export const profilePage = (lang: Lang) => ({
  '@context': context,
  '@type': 'ProfilePage',
  url: absolute(paths.resume[lang]),
  inLanguage: htmlLang[lang],
  mainEntity: person(lang),
});

export function article(post: Post) {
  const lang = langOf(post);
  const { title, description, date } = post.data;
  return {
    '@context': context,
    '@type': 'BlogPosting',
    headline: title,
    description,
    url: absolute(urlOf(post)),
    mainEntityOfPage: absolute(urlOf(post)),
    image: absolute(coverImage(post)),
    ...(date && { datePublished: date.toISOString() }),
    inLanguage: htmlLang[lang],
    author: { '@type': 'Person', '@id': personId, name: 'Marcelo Fachinelli', url: absolute(paths.resume[lang]) },
  };
}
