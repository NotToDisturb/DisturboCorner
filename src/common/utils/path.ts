/** Strip trailing slashes so `/about/` (GitHub Pages directory URL) matches the `/about` route. */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}
