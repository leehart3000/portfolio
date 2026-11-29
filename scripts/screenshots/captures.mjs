// The list of project screenshots that take.mjs re-takes.
//
// One key per project id (the name of the file in src/content/projects/,
// without ".md"). Each project has a list of captures:
//
//   file      File name in src/assets/screenshots/, as the project file uses it.
//   url       The page to open.
//   viewport  "desktop" (1280 x 800) or "mobile" (375 x 667). Both use a
//             device scale factor of 2. Default: "desktop".
//   scheme    "light" or "dark". Default: "light".
//   steps     Optional, run in order before the shot:
//               { waitFor: 'selector' }                 wait until it shows
//               { click: 'selector' }
//               { fill: { selector: '...', value: '...' } }
//               { wait: 500 }                           pause, in milliseconds
//               { css: '.banner { display: none }' }    inject CSS
//   outDir    Optional, only for testing: a folder, relative to the project
//             folder, to write to instead of src/assets/screenshots/.
//

export const captures = {
  codonandon: [
    { file: 'codonandon-start.jpg', url: 'https://codonandon.hartsoft.dev/', viewport: 'mobile' },
    {
      // TODO
      file: 'codonandon-game.jpg',
      url: 'https://codonandon.hartsoft.dev/',
      viewport: 'mobile',
      steps: [{ click: 'text=Play' }, { wait: 1000 }],
    },
    {
      file: 'codonandon-settings.jpg',
      url: 'https://codonandon.hartsoft.dev/',
      viewport: 'mobile',
      steps: [{ click: 'text=Settings' }, { wait: 500 }],
    },
    {
      file: 'codonandon-scores.jpg',
      url: 'https://codonandon.hartsoft.dev/',
      viewport: 'mobile',
      steps: [{ click: 'text=Scores' }, { wait: 500 }],
    },
  ],

  datawrangler: [
    // TODO
    { file: 'datawrangler-1.jpg', url: 'https://datawrangler.org/' },
    { file: 'datawrangler-2.jpg', url: 'https://datawrangler.org/' },
    { file: 'datawrangler-3.jpg', url: 'https://datawrangler.org/' },
  ],

  'disease-observer': [
    { file: 'disease-observer-home.jpg', url: 'https://disease.observer/' },
    { file: 'disease-observer-diseases.jpg', url: 'https://disease.observer/diseases' },
    {
      // TODO
      file: 'disease-observer-diseases-covid-19-map.jpg',
      url: 'https://disease.observer/diseases/covid-19',
      steps: [{ wait: 2000 }],
    },
    {
      // TODO
      file: 'disease-observer-diseases-covid-19-chart.jpg',
      url: 'https://disease.observer/diseases/covid-19',
      steps: [{ click: 'text=Chart' }, { wait: 2000 }],
    },
  ],

  dnabarcode: [
    // TODO
    { file: 'dnabarcode-identify.jpg', url: 'https://dnabarcode.org/identify' },
    {
      // TODO
      file: 'dnabarcode-identification.jpg',
      url: 'https://dnabarcode.org/identify',
      steps: [
        { fill: { selector: 'textarea', value: 'ACTGACTGACTGACTGACTG' } },
        { click: 'button[type=submit]' },
        { wait: 3000 },
      ],
    },
    { file: 'dnabarcode-how-it-works.jpg', url: 'https://dnabarcode.org/how-it-works' },
  ],

  elementorium: [
    {
      file: 'elementorium-shop-elements-cubes.jpg',
      url: 'https://elementorium.co.uk/shop/elements/cubes',
    },
    {
      file: 'elementorium-shop-minerals-tumbled.jpg',
      url: 'https://elementorium.co.uk/shop/minerals/tumbled',
    },
    {
      // TODO
      file: 'elementorium-basket.jpg',
      url: 'https://elementorium.co.uk/shop/elements/cubes',
      steps: [
        { click: 'text=Add to basket' },
        { wait: 1000 },
        { click: 'text=Basket' },
        { wait: 1000 },
      ],
    },
  ],

  epiplot: [
    { file: 'epiplot-docs-home.jpg', url: 'https://leehart3000.github.io/epiplot/' },
    {
      file: 'epiplot-docs-api-reference.jpg',
      url: 'https://leehart3000.github.io/epiplot/api.html',
    },
    {
      file: 'epiplot-docs-case-studies-covid-19.jpg',
      url: 'https://leehart3000.github.io/epiplot/case-studies/covid-england-2020-21.html',
    },
  ],

  'malaria-observer': [
    {
      file: 'malaria-observer-datasets-pf8.jpg',
      url: 'https://malaria.observer/datasets/pf8',
    },
    {
      file: 'malaria-observer-explorer-table.jpg',
      url: 'https://malaria.observer/explorer/table/?set=pf8',
      steps: [{ wait: 2000 }],
    },
    {
      file: 'malaria-observer-explorer-geo.jpg',
      url: 'https://malaria.observer/explorer/geo/?set=pf8',
      steps: [{ wait: 2000 }],
    },
  ],

  protoeln: [
    { file: 'protoeln-home.jpg', url: 'https://protoeln.org/' },
    { file: 'protoeln-projects.jpg', url: 'https://protoeln.org/projects' },
    { file: 'protoeln-project-detail.jpg', url: 'https://protoeln.org/projects/HTT' },
    { file: 'protoeln-notebook-detail.jpg', url: 'https://protoeln.org/notebooks/6aef21b11a9a5f2429fe1a5d' },
    { file: 'protoeln-entry-detail.jpg', url: 'https://protoeln.org/entries/ELN-2026-0007' },
  ],

  protolims: [
    { file: 'protolims-home.jpg', url: 'https://protolims.org/' },
    // TODO
  ],

  statinfer: [
    {
      file: 'statinfer-function-tTest.jpg',
      url: 'https://leehart3000.github.io/statinfer/functions/tTest.html',
    },
    { file: 'statinfer-t-test-demo.jpg', url: 'https://statinfer.vercel.app/t-test' },
    {
      file: 'statinfer-correlation-test-demo.jpg',
      url: 'https://statinfer.vercel.app/correlation-test#demo-data',
    },
  ],

  zarrextract: [
    // CHECK: guessed address for the API page of the docs.
    { file: 'zarrextract-readthedocs-api.jpg', url: 'https://zarrextract.readthedocs.io/en/latest/api.html' },
    { file: 'zarrextract-pypi.jpg', url: 'https://pypi.org/project/zarrextract/' },
  ],
};
