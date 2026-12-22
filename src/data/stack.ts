// The brand color shows when its row is hovered. Brands that are near black keep the ink color, so they stay visible in dark mode.
const tool = (name: string, icon: string, brand?: string) => ({ name, icon: `stack/${icon}`, brand });

export const stack = [
	{
		category: 'Frontend',
		tools: [
			tool('Vue 3', 'vuedotjs', '#4fc08d'),
			tool('Inertia.js', 'inertia', '#9553e9'),
			tool('Livewire', 'livewire', '#fb70a9'),
			tool('Alpine.js', 'alpinedotjs', '#8bc0d0'),
			tool('Tailwind CSS', 'tailwindcss', '#06b6d4'),
			tool('Bootstrap', 'bootstrap', '#7952b3'),
		],
	},
	{
		category: 'Backend',
		tools: [
			tool('Laravel', 'laravel', '#ff2d20'),
			tool('PHP', 'php', '#777bb4'),
			tool('Node.js', 'nodedotjs', '#5fa04e'),
			tool('Express', 'express'),
			tool('CodeIgniter', 'codeigniter', '#ef4223'),
		],
	},
	{
		category: 'Database',
		tools: [tool('MySQL', 'mysql', '#4479a1'), tool('PostgreSQL', 'postgresql', '#4169e1'), tool('MongoDB', 'mongodb', '#47a248'), tool('Prisma', 'prisma')],
	},
	{
		category: 'Mobile & AI',
		tools: [tool('Flutter', 'flutter', '#02569b'), tool('Strapi', 'strapi', '#4945ff'), tool('Gemini API', 'googlegemini', '#8e75b2')],
	},
	{
		category: 'Workflow',
		tools: [tool('Git', 'git', '#f05032'), tool('Docker', 'docker', '#2496ed'), tool('Linux', 'linux'), tool('Jira', 'jira', '#0052cc'), tool('Figma', 'figma', '#f24e1e')],
	},
];
