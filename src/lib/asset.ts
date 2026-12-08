export function asset(path: string): string {
  if (!path) return path;
  if (path.startsWith("data:") || path.startsWith("blob:") || /^https?:\/\//.test(path)) {
    return path;
  }
  const base = import.meta.env.BASE_URL;
  if (path.startsWith(base)) return path;
  const relative = path.startsWith("/") ? path.slice(1) : path;
  return `${base}${relative}`;
}
