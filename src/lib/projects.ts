import type { CollectionEntry } from 'astro:content';

// A project gets its own page only when it has something to show there:
// write-up text or screenshots. The project page, the links to it, and the
// sitemap all use this one rule, so no link points at a page that doesn't
// exist.
export function projectHasPage(project: CollectionEntry<'projects'>): boolean {
  const hasBody = (project.body ?? '').trim().length > 0;
  const hasScreenshots = (project.data.screenshots ?? []).length > 0;
  return hasBody || hasScreenshots;
}
