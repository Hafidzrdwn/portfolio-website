export interface Tool {
	name: string;
	href: string;
	icon: string;
	// Shown when the row is hovered. Left out for near-black brands, which keep the ink color to stay visible in dark mode.
	brand?: string;
}

const tool = (name: string, href: string, icon: string, brand?: string): Tool => ({ name, href, icon: `stack/${icon}`, brand });

// The union of the CV's skills and the v1 site's tech stack. Frontend sits on top of the pile, tools are its base. Each row starts with the ones used most.
export const stack = [
	{
		category: 'frontend',
		tools: [
			tool('Vue.js', 'https://vuejs.org', 'vuedotjs', '#4fc08d'),
			tool('React', 'https://react.dev', 'react', '#61dafb'),
			tool('Tailwind CSS', 'https://tailwindcss.com', 'tailwindcss', '#06b6d4'),
			tool('Redux', 'https://redux.js.org', 'redux', '#764abc'),
			tool('Astro', 'https://astro.build', 'astro', '#bc52ee'),
			tool('Inertia.js', 'https://inertiajs.com', 'inertia', '#9553e9'),
			tool('Livewire', 'https://livewire.laravel.com', 'livewire', '#fb70a9'),
			tool('Alpine.js', 'https://alpinejs.dev', 'alpinedotjs', '#8bc0d0'),
			tool('Bootstrap', 'https://getbootstrap.com', 'bootstrap', '#7952b3'),
			tool('jQuery', 'https://jquery.com', 'jquery', '#0769ad'),
			tool('SCSS', 'https://sass-lang.com', 'sass', '#cc6699'),
		],
	},
	{
		category: 'backend',
		tools: [
			tool('Laravel', 'https://laravel.com', 'laravel', '#ff2d20'),
			tool('Node.js', 'https://nodejs.org', 'nodedotjs', '#5fa04e'),
			tool('Express', 'https://expressjs.com', 'express'),
			tool('CodeIgniter', 'https://codeigniter.com', 'codeigniter', '#ef4223'),
		],
	},
	{
		category: 'database',
		tools: [
			tool('MySQL', 'https://www.mysql.com', 'mysql', '#4479a1'),
			tool('PostgreSQL', 'https://www.postgresql.org', 'postgresql', '#4169e1'),
			tool('MongoDB', 'https://www.mongodb.com', 'mongodb', '#47a248'),
			tool('Supabase', 'https://supabase.com', 'supabase', '#3fcf8e'),
			tool('SQLite', 'https://www.sqlite.org', 'sqlite'),
			tool('Prisma', 'https://www.prisma.io', 'prisma'),
		],
	},
	{
		category: 'languages',
		tools: [
			tool('TypeScript', 'https://www.typescriptlang.org', 'typescript', '#3178c6'),
			tool('PHP', 'https://www.php.net', 'php', '#777bb4'),
			tool('JavaScript', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'javascript', '#f7df1e'),
			tool('Python', 'https://www.python.org', 'python', '#3776ab'),
			// SQL has neither a logo nor a home page of its own.
			{ name: 'SQL', href: 'https://en.wikipedia.org/wiki/SQL', icon: 'lucide:database' } as Tool,
		],
	},
	{
		category: 'tools',
		tools: [
			tool('Git', 'https://git-scm.com', 'git', '#f05032'),
			tool('GitHub', 'https://github.com', 'github'),
			tool('Firebase', 'https://firebase.google.com', 'firebase', '#dd2c00'),
			tool('Playwright', 'https://playwright.dev', 'playwright', '#2ead33'),
			tool('Postman', 'https://www.postman.com', 'postman', '#ff6c37'),
			tool('DBeaver', 'https://dbeaver.io', 'dbeaver'),
			tool('Figma', 'https://www.figma.com', 'figma', '#f24e1e'),
			tool('Notion', 'https://www.notion.com', 'notion'),
			tool('Trello', 'https://trello.com', 'trello', '#0052cc'),
		],
	},
] as const;
