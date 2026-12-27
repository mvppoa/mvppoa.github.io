import { respond, siteIndex } from '../../lib/markdown';

export const GET = async () => respond(await siteIndex('pt'), 'pt', 'text/plain');
