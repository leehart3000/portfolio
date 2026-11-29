import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { statusMeta } from '../data/status-meta';
import { projectHasPage } from '../lib/projects';
import { slugify } from '../lib/slugify';
import { getAllTechNames } from '../lib/tech-names';

// Every public page, listed by hand from the same sources the pages use.
// Redirects, the API and the 404 page are left out on purpose.
const staticPaths = [
  '/',
  '/projects',
  '/tech',
  '/employments',
  '/certificates',
  '/contact',
  '/privacy',
  '/project-statuses',
];

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const [projects, employments, techNames] = await Promise.all([
    getCollection('projects'),
    getCollection('employments'),
    getAllTechNames(),
  ]);

  const paths = [
    ...staticPaths,
    ...projects.filter(projectHasPage).map((p) => `/projects/${p.id}`),
    ...employments.map((e) => `/employments/${e.id}`),
    ...Object.keys(statusMeta).map((s) => `/project-statuses/${s}`),
    ...techNames.map((t) => `/tech/${slugify(t)}`),
  ];

  // Pages are served with a trailing slash, the same address the canonical
  // links declare.
  const urls = [...new Set(paths)]
    .map((path) => new URL(path.endsWith('/') ? path : `${path}/`, site).href)
    .sort();

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join('\n') +
    '\n</urlset>\n';

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
