import type { PlaygroundApp } from './playground';

// These wait in a folder of the lab instead of on its desk. `repo` is there when the name on GitHub is too long to show.
export const folderApps = {
	'judol-classifier': { category: 'data-ai', status: 'live', icon: 'shield-ban', tile: 'success', made: '2026-12-11', stack: ['Python', 'scikit-learn', 'Streamlit'], site: 'dm-classification-judol.streamlit.app', repo: 'dm-classification-judol' },
	'absa-mbg': { category: 'data-ai', status: 'building', icon: 'utensils', tile: 'ink', made: '2026-06-28', stack: ['Python', 'YouTube API'] },
	'ai-augmented-dashboard': { category: 'data-ai', status: 'live', icon: 'chart-no-axes-combined', tile: 'muted', made: '2026-06-17', stack: ['React', 'D3', 'Gemini', 'Firebase'], site: 'ai-salesdash.hafidzrdwn.dev' },
	'bank-churners': { category: 'data-ai', status: 'code', icon: 'credit-card', tile: 'plain', made: '2026-06-16', stack: ['Python', 'pandas', 'Streamlit'], repo: 'bankchurners_analytics_crm' },
	'ruangguru-reviews': { category: 'data-ai', status: 'code', icon: 'message-square-quote', tile: 'success', made: '2026-04-16', stack: ['Python', 'pandas', 'Jupyter'], repo: 'bigdata_iot_sentimen_ruangguru_reviews' },
	'smart-farming': { category: 'data-ai', status: 'code', icon: 'sprout', tile: 'ink', made: '2026-03-10', stack: ['Python', 'pandas', 'Streamlit'], repo: 'data-lifecycle-smart-farming-23082010093' },

	masimen: { category: 'archive', status: 'archived', icon: 'trophy', tile: 'success', made: '2025-02-21', stack: ['PHP', 'MySQL', 'Bootstrap'] },
	'bijak-sampah': { category: 'archive', status: 'archived', icon: 'recycle', tile: 'ink', made: '2024-05-19', stack: ['Vue 3', 'Vue Router', 'Vite'] },
	'madura-destination': { category: 'archive', status: 'archived', icon: 'map', tile: 'plain', made: '2024-01-15', stack: ['HTML', 'CSS', 'Bootstrap'], site: 'madura-destination.netlify.app' },
	cafekita: { category: 'archive', status: 'archived', icon: 'coffee', tile: 'muted', made: '2023-09-10', stack: ['Nuxt 2', 'Supabase'] },
	pilihanku: { category: 'archive', status: 'archived', icon: 'vote', tile: 'success', made: '2023-06-06', stack: ['PHP'] },
	'formify-web-app': { category: 'archive', status: 'archived', icon: 'text-cursor-input', tile: 'ink', made: '2023-05-15', stack: ['Laravel', 'Sanctum'] },
	'vaccinify-web-app': { category: 'archive', status: 'archived', icon: 'syringe', tile: 'plain', made: '2023-02-23', stack: ['Vue 3', 'Vuex', 'Laravel'] },
	'web-sistem-gaji-karyawan': { category: 'archive', status: 'archived', icon: 'banknote', tile: 'muted', made: '2023-02-02', stack: ['Laravel'] },
	'web-burger-order': { category: 'archive', status: 'archived', icon: 'sandwich', tile: 'success', made: '2022-11-04', stack: ['JavaScript', 'CSS'] },
	wondercode: { category: 'archive', status: 'archived', icon: 'messages-square', tile: 'ink', made: '2022-11-03', stack: ['Laravel', 'Socialite'] },
	'lara-notes': { category: 'archive', status: 'archived', icon: 'notebook-pen', tile: 'plain', made: '2022-07-07', stack: ['Laravel'] },
	'express-list-app': { category: 'archive', status: 'archived', icon: 'list-todo', tile: 'muted', made: '2022-04-20', stack: ['Express', 'EJS', 'MySQL'] },
	'create-on': { category: 'archive', status: 'archived', icon: 'graduation-cap', tile: 'success', made: '2021-07-25', stack: ['HTML', 'CSS', 'JavaScript'], site: 'create-on.netlify.app' },
} satisfies Record<string, PlaygroundApp>;

export type FolderSlug = keyof typeof folderApps;
