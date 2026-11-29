// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import rehypeExternalLinks from 'rehype-external-links';
import { unified } from '@astrojs/markdown-remark';

// https://astro.build/config
export default defineConfig({
	site: 'https://hartsoft.dev',
	adapter: cloudflare({
		imageService: 'compile',
	}),
  redirects: {
    '/cv': '/docs/Lee_Hart_public_CV_Nov2026.pdf',
    '/docs/Lee_Hart_public_CV_Sep2026.pdf': '/docs/Lee_Hart_public_CV_Nov2026.pdf',
    '/projects/tetraminos': '/projects/codonandon',
    '/tech/application-programming-interface-api': '/tech/api',
    '/tech/javascript-object-notation-json': '/tech/json',
    '/tech/asynchronous-javascript-and-xml-ajax': '/tech/ajax',
  },
	markdown: {
    processor: unified({
      rehypePlugins: [
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
      ],
    }),
  },
  env: {
    schema: {
      // The Turnstile site key is public. The default is Cloudflare's
      // "always passes" test key, so local builds work without setup.
      // Production sets the real key as a Workers Builds build variable.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        default: '1x00000000000000000000AA',
      }),
    },
  },
  vite: {
    build: {
      // Never inline small scripts and stylesheets into the HTML. They are
      // served from /_astro/ instead, so the Content-Security-Policy in
      // public/_headers can allow them with 'self' and needs no hashes.
      assetsInlineLimit: 0,
    },
  },
  // Astro 7 changed the default to 'jsx', which can remove spaces between
  // inline elements; keep Astro 6's behaviour.
  compressHTML: true,
});