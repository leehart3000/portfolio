---
title: "ProtoELN"
status: "growing"
order: 9
summary: "ProtoELN is a prototype Electronic Lab Notebook (ELN) for writing up experiments, protocols and notes, with a record of every save and numbered, hash-chained versions, built with Vue, Express and MongoDB on Cloudflare Workers."
liveUrl: "https://protoeln.org"
tech: ["TypeScript", "JavaScript", "Vue.js", "Vue Router", "TanStack Query", "Tiptap", "Tailwind CSS", "HTML", "CSS", "Vite", "Node.js", "Express", "MongoDB", "Mongoose", "JSON", "REST", "API", "OAuth", "JSON Web Token (JWT)", "Cloudflare", "Cloudflare Workers", "Cloudflare Durable Objects", "Cloudflare R2", "Cloudflare Wrangler", "Vitest", "Playwright", "ESLint", "Prettier", "pnpm", "just", "Python", "GitLab", "CI/CD", "Markdown", "Mermaid", "Electronic Lab Notebook (ELN)", "Git", "GitHub", "Microsoft Visual Studio Code (VS Code)", "Generative AI (GenAI)"]
repoUrl: "https://gitlab.com/leehart3000/protoeln"
mirrorUrl: "https://github.com/leehart3000/protoeln"
repoIsPrivate: false
logo: "/logos/protoeln.svg"
logoDark: "/logos/protoeln-dark.svg"
screenshots:
  - "../../assets/screenshots/protoeln-home.jpg"
  - "../../assets/screenshots/protoeln-projects.jpg"
  - "../../assets/screenshots/protoeln-project-detail.jpg"
  - "../../assets/screenshots/protoeln-notebook-detail.jpg"
  - "../../assets/screenshots/protoeln-entry-detail.jpg"
---

ProtoELN is a prototype web-based Electronic Lab Notebook for recording experiments, protocols and notes. It is designed around standard ELN practice: entries belong to their authors, every change is recorded, and versions can't be changed through the app. It is a companion to ProtoLIMS, and entries can link to records there.

**Projects** contain **notebooks**, which contain **entries**, each with a readable code such as `ELN-2026-0042`. An entry can hold:

- rich text and tables, written in a Tiptap editor
- images and files, in imported entries
- protocol steps that can be ticked off, recording who ticked each one and when
- lists of materials, with suppliers, catalogue and lot numbers
- links to other entries, and to records elsewhere, such as ProtoLIMS samples

Features include:

- every save recorded as a change, with who made it and when
- numbered **versions**, each with a hash that includes the hash of the one before
- sign-in with ORCID, and roles in each project
- importers for published notebooks, from Word files and LabArchives exports, crediting the original authors
- a **read-only lock**, set on the server, for the public demo at protoeln.org

Planned, but not built yet: review and signing, structured data (such as pasted spreadsheet cells, and CSV or JSON files), corrections by addendum, and redaction with a visible record.

The website is a Vue and TypeScript single-page app, styled with Tailwind CSS. The API is an Express app with MongoDB through Mongoose. Both are served by one Cloudflare Worker, with the API running in a Durable Object that keeps its database connection open, and files stored in Cloudflare R2. Entry content uses ProtoELN's own documented format, shared by the API and the website.

Every change is checked on GitLab CI: Prettier, ESLint, TypeScript and Vitest (with coverage) for each part. Merged changes deploy automatically to a staging site, and tagged releases to production.

ProtoELN is free software under the GNU Affero General Public License (AGPL-3.0).
