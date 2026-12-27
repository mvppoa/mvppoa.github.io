import type { APIRoute } from 'astro';
import { article, respond } from '../../../../lib/markdown';
import { postPaths, type Post } from '../../../../lib/posts';

export const getStaticPaths = () => postPaths('pt');

export const GET: APIRoute<{ post: Post }> = async ({ props }) => respond(await article(props.post), 'pt');
