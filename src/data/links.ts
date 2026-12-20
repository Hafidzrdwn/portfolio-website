export const cvUrl = '/CV_Hafidz_Ridwan_Cahya.pdf';

export const links = {
	linkedin: 'https://linkedin.com/in/hafidzrdwn',
	github: 'https://github.com/hafidzrdwn',
	instagram: 'https://instagram.com/hafidzrdwn',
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

export const sections = ['stack', 'about', 'experience', 'projects', 'contact'] as const;
