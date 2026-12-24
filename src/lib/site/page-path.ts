/** The page without its language, as listed in pages.ts: '/id/analytics/' is 'analytics' and both homes are ''. */
export const pagePath = (pathname: string) => pathname.replace(/^\/id(?=\/|$)/, '').replace(/^\/|\/$/g, '');
