import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { htmlLang, paths, strings, type Lang } from './i18n';
import { getPosts, urlOf } from './posts';

export async function feed(lang: Lang, context: APIContext) {
  const site = context.site!;
  const posts = (await getPosts(lang)).filter((post) => post.data.date);
  return rss({
    title: 'Marcelo Fachinelli',
    description: strings[lang].siteDescription,
    site: new URL(paths.home[lang], site),
    customData: `<language>${htmlLang[lang]}</language>`,
    items: posts.map((post) => {
      const url = new URL(urlOf(post), site);
      // Feed readers identify a post by this link. The 2018 post was published
      // with http, so keep it or subscribers see the post as new.
      if (post.data.path) url.protocol = 'http:';
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: url.href,
        content: post.rendered?.html.replace(/(href|src)="\//g, `$1="${site.origin}/`),
      };
    }),
  });
}
