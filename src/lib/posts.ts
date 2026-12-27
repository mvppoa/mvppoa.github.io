import { getCollection, type CollectionEntry } from 'astro:content';
import { paths, type Lang } from './i18n';

export type Post = CollectionEntry<'blog'>;

const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

export const slugOf = (post: Post) => post.id.split('/')[0];
export const langOf = (post: Post) => post.id.split('/')[1] as Lang;
export const urlOf = (post: Post) =>
  post.data.path ?? `${paths.blog[langOf(post)]}${slugOf(post)}/`;

/** The cover as a picture file, for link previews and search results. */
export const coverImage = (post: Post) => `/covers/${slugOf(post)}.png`;

export const minutesToRead = (post: Post) =>
  Math.max(1, Math.round((post.body ?? '').split(/\s+/).length / 220));

/** Newest first. Drafts have no date yet, so they come before everything else. */
export async function getPosts(lang: Lang): Promise<Post[]> {
  const posts = await getCollection(
    'blog',
    (post) => langOf(post) === lang && (showDrafts || !post.data.draft),
  );
  const time = (post: Post) => post.data.date?.getTime() ?? Infinity;
  return posts.sort((a, b) => (time(a) === time(b) ? 0 : time(b) - time(a)));
}

export async function getTranslation(post: Post): Promise<Post | undefined> {
  const others = await getPosts(langOf(post) === 'en' ? 'pt' : 'en');
  return others.find((other) => slugOf(other) === slugOf(post));
}

/** Paths for the [slug] pages. A post with its own `path` has its own page file. */
export async function postPaths(lang: Lang) {
  const posts = await getPosts(lang);
  return posts
    .filter((post) => !post.data.path)
    .map((post) => ({ params: { slug: slugOf(post) }, props: { post } }));
}
