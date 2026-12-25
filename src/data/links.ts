export const cvUrl = '/CV_Hafidz_Ridwan_Cahya.pdf';
export const firstVersionUrl = 'https://v1.hafidzrdwn.dev';

export const links = {
	linkedin: 'https://www.linkedin.com/in/hafidzrdwn',
	github: 'https://github.com/hafidzrdwn',
	instagram: 'https://www.instagram.com/hafidzrdwn/',
	whatsapp: 'https://wa.me/6282141068404',
	email: 'mailto:hafidz10032005@gmail.com',
};

export const footerSocials = [
	{ name: 'LinkedIn', href: links.linkedin },
	{ name: 'GitHub', href: links.github },
	{ name: 'WhatsApp', href: links.whatsapp },
	{ name: 'Email', href: links.email },
];

export const aboutSocials = [
	{ name: 'GitHub', icon: 'lucide:github', href: links.github },
	{ name: 'LinkedIn', icon: 'lucide:linkedin', href: links.linkedin },
	{ name: 'Instagram', icon: 'lucide:instagram', href: links.instagram },
	{ name: 'Email', icon: 'lucide:mail', href: links.email },
];

export const contactChannels = [
	{ key: 'whatsapp', name: 'WhatsApp', icon: 'lucide:message-circle', handle: '+62 821-4106-8404', href: links.whatsapp },
	{ key: 'email', name: 'Email', icon: 'lucide:mail', handle: 'hafidz10032005@gmail.com', href: links.email },
	{ key: 'linkedin', name: 'LinkedIn', icon: 'lucide:linkedin', handle: 'in/hafidzrdwn', href: links.linkedin },
	{ key: 'github', name: 'GitHub', icon: 'lucide:github', handle: '@hafidzrdwn', href: links.github },
] as const;

export const sections = ['stack', 'about', 'experience', 'projects', 'contact'] as const;

/** Pages that only the footer and search engines link to. */
export const communityPages = ['analytics', 'messages', 'resources'] as const;
