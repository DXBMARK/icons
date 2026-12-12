# Known limitations

Status for 1.0.0, 12 December 2026.

| Area | Limitation | Plan |
| --- | --- | --- |
| React Native | Adapter is experimental and has not been tested on a device | Device tests before it is marked as tested |
| Angular | No native component. Angular uses the `<dx-icon>` Web Component with `CUSTOM_ELEMENTS_SCHEMA` | Native component on the roadmap |
| Duotone | 938 icons in the duotone set are single-colour fallbacks (navy structure with no accent) and 200 use a tint only. 4,017 are true two-colour designs | Manual overrides as icons are reviewed |
| Brand icons | 388 third-party brand marks have no duotone variant by design | None |
| Bundle size | The shared renderer is about 1.8 KB gzip larger than Tabler's for a single icon, because of duotone, `IconProvider` and input checks | Measured on every release |
| SVG through `<img>` | Duotone SVG files loaded with `<img>` cannot read page CSS and keep their built-in colours | Use inline SVG or sprites to theme |
| Search engines | `robots.txt` only takes effect at a host root, so it applies on icons.dxbmark.com, not under /icons/ on github.io | Custom domain |

## Browser and accessibility test coverage

The last full validation (GitHub Actions run 48910554709, 12 December 2026, on the release candidate code that 1.0.0 is built from) passed the repository browser suite (24 runs) and the documentation site suite (55 runs) in Chromium, Firefox, WebKit and mobile Safari, with axe accessibility checks and reviewed screenshot baselines. The stable 1.0.0 code itself has passed local checks only. Full validation runs on the `v1.0.0` tag before anything is staged on npm.

Not covered by automated browser tests:

- The packaged React, Vue, Svelte, Solid and Preact components are not rendered in a real browser. Production builds compile against the tarball, and markup is covered by the renderer tests.
- The landing page and the Explorer first screen have no reviewed full-page screenshot baselines.
- Right-to-left layout, high-contrast mode and screen-reader announcements are not tested.
- axe finds a subset of accessibility problems automatically. Full WCAG conformance is not claimed. Lighthouse runs as a report only.
