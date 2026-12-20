const tool = (name: string, icon: string) => ({ name, icon: `stack/${icon}` });

export const stack = [
	{
		category: 'Frontend',
		tools: [
			tool('Vue 3', 'vuedotjs'),
			tool('Inertia.js', 'inertia'),
			tool('Livewire', 'livewire'),
			tool('Alpine.js', 'alpinedotjs'),
			tool('Tailwind CSS', 'tailwindcss'),
			tool('Bootstrap', 'bootstrap'),
		],
	},
	{
		category: 'Backend',
		tools: [
			tool('Laravel', 'laravel'),
			tool('PHP', 'php'),
			tool('Node.js', 'nodedotjs'),
			tool('Express', 'express'),
			tool('CodeIgniter', 'codeigniter'),
		],
	},
	{
		category: 'Database',
		tools: [tool('MySQL', 'mysql'), tool('PostgreSQL', 'postgresql'), tool('MongoDB', 'mongodb'), tool('Prisma', 'prisma')],
	},
	{
		category: 'Mobile & AI',
		tools: [tool('Flutter', 'flutter'), tool('Strapi', 'strapi'), tool('Gemini API', 'googlegemini')],
	},
	{
		category: 'Workflow',
		tools: [tool('Git', 'git'), tool('Docker', 'docker'), tool('Linux', 'linux'), tool('Jira', 'jira'), tool('Figma', 'figma')],
	},
];
