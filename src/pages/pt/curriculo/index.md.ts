import { respond, resume } from '../../../lib/markdown';

export const GET = () => respond(resume('pt'), 'pt');
