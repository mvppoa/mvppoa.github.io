import { getEntry } from 'astro:content';
import { article, respond } from '../../../../../../lib/markdown';

export const GET = async () => respond(await article((await getEntry('blog', 'docker-commands/pt'))!), 'pt');
