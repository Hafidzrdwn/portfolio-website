/** ?demo fills the community pages with made-up content, on the dev server only. */
export const isDemo = () => import.meta.env.DEV && new URLSearchParams(location.search).has('demo');
