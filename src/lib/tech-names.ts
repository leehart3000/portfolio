import { getCollection } from 'astro:content';

// Every tech name used by a project, employment or certificate. Each one
// gets a page at /tech/<slugify(name)>.
export async function getAllTechNames(): Promise<string[]> {
  const [projects, employments, certificates] = await Promise.all([
    getCollection('projects'),
    getCollection('employments'),
    getCollection('certificates'),
  ]);
  const names = new Set<string>();
  for (const entry of [...projects, ...employments, ...certificates]) {
    entry.data.tech.forEach((t) => names.add(t));
  }
  return [...names];
}
