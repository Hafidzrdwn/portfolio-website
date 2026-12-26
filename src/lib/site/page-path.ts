export const pagePath = (pathname: string) => pathname.replace(/^\/id(?=\/|$)/, '').replace(/^\/|\/$/g, '');
