---
title: "Disease Observer"
status: "growing"
order: 12
summary: "Disease Observer brings published infectious disease surveillance data together in one place, with maps, charts and tables of the latest figures for England and the United States, updated every week."
tech: ["TypeScript", "JavaScript", "Next.js", "React", "Tailwind CSS", "HTML", "CSS", "SVG", "MapLibre GL JS", "OpenStreetMap", "Node.js", "Zod", "Drizzle ORM", "PostgreSQL", "PostGIS", "Neon", "SQL", "Vercel", "Cloudflare", "Extract, Transform, Load (ETL)", "GitHub Actions", "CI/CD", "Dependabot", "Playwright", "axe-core", "ESLint", "pnpm", "Docker", "Responsive Web Design (RWD)", "Git", "GitHub", "Microsoft Visual Studio Code (VS Code)", "Generative AI (GenAI)"]
liveUrl: "https://disease.observer"
repoUrl: "https://github.com/leehart3000/disease-observer"
repoIsPrivate: false
logo: "/logos/disease-observer.svg"
logoDark: "/logos/disease-observer-dark.svg"
screenshots:
  - "../../assets/screenshots/disease-observer-home.jpg"
  - "../../assets/screenshots/disease-observer-diseases.jpg"
  - "../../assets/screenshots/disease-observer-diseases-covid-19-map.jpg"
  - "../../assets/screenshots/disease-observer-diseases-covid-19-chart.jpg"
---

Disease Observer brings published data on infectious diseases together in one place, so that anyone can see what is being reported and where. It currently covers COVID-19 and measles in England, from the UK Health Security Agency, and hospital admissions for influenza, RSV and COVID-19 in the United States, from the CDC.

- **Maps** for each dataset, coloured by the latest figure for each area
- **Charts** of weekly figures, comparing a place with up to three of its areas
- **Tables** of every figure, searchable, sortable and linked to the map and the chart
- **Honest numbers:** recent weeks are marked provisional, missing weeks are shown as missing, and each dataset says what to know before relying on it
- **Shareable views:** the chosen areas and period are in the address, and every page has a link-preview picture

It is built with Next.js, React and TypeScript, styled with Tailwind CSS, and hosted on Vercel. Scheduled jobs on GitHub Actions fetch the data each week, check it with Zod, and load it into PostgreSQL with PostGIS, on Neon, through Drizzle ORM. Pages are prerendered and cached, so nothing queries the database when a page is built. MapLibre GL JS draws the maps, and the charts are hand-built SVG, with no charting library.

Charts and maps have keyboard and screen reader equivalents. Playwright tests run at desktop and phone sizes against a production build, and axe-core checks every page for accessibility problems, in light and dark themes.

Every data source is checked for a clear, free licence before it is used, and credited on the site's Sources page. Disease Observer is free software under the GNU Affero General Public License (AGPL-3.0).
