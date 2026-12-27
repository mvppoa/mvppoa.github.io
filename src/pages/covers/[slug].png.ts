// Each post's cover as a picture, for link previews and search results, which can't show SVG.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { drawCover } from '../../lib/cover';
import { getPosts, slugOf } from '../../lib/posts';

export async function getStaticPaths() {
  const posts = [...(await getPosts('en')), ...(await getPosts('pt'))];
  return [...new Set(posts.map(slugOf))].map((slug) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 640 360">${drawCover(params.slug!)}</svg>`;
  return new Response(new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer()), {
    headers: { 'Content-Type': 'image/png' },
  });
};
