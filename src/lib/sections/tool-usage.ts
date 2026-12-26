import { experience } from '@/data/experience';
import { projects } from '@/data/projects';

const plain = (name: string) => name.toLowerCase().replace(/(\.js| css| \d+)$/, '');
const uses = (tools: string[], name: string) => tools.some((tool) => plain(tool) === plain(name));
const roles = experience.flatMap((job) => job.roles);

export const toolUsage = (name: string) => ({
	roles: roles.filter(({ tools }) => uses(tools, name)).length,
	projects: projects.filter(({ stack }) => uses(stack, name)).length,
});
