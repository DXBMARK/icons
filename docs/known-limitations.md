# Known limitations

Status for 1.0.0-rc.1, 10 December 2026.

| Area | Limitation | Plan |
| --- | --- | --- |
| React Native | Adapter is experimental and has not been tested on a device | Device tests before it is marked as tested |
| Angular | No native component. Angular uses the `<dx-icon>` Web Component with `CUSTOM_ELEMENTS_SCHEMA` | Native component on the roadmap |
| Duotone | 938 icons in the duotone set are single-colour fallbacks (navy structure with no accent) and 200 use a tint only. 4,017 are true two-colour designs | Manual overrides as icons are reviewed |
| Brand icons | 388 third-party brand marks have no duotone variant by design | None |
| Bundle size | The shared renderer is about 1.8 KB gzip larger than Tabler's for a single icon, because of duotone, `IconProvider` and input checks | Measured on every release |
| SVG through `<img>` | Duotone SVG files loaded with `<img>` cannot read page CSS and keep their built-in colours | Use inline SVG or sprites to theme |
| Search engines | `robots.txt` only takes effect at a host root, so it applies on icons.dxbmark.com, not under /icons/ on github.io | Custom domain |

## Browser test coverage (10 December 2026)

The browser suite that runs in CI has 6 tests in Chromium, Firefox, WebKit and mobile Safari (24 runs, all passed in run 48533622232). An earlier draft of 15 tests in 5 projects (75 runs, including a tablet project) was written in the package build workspace but never executed, because browsers could not be installed there, and it targets an earlier version of the explorer. These checks from that draft are not yet automated in a browser:

- landing page: loads under `/icons/` and at a domain root, links resolve, axe, screenshot;
- explorer: search by name and by Lucide name, category filter, size, stroke and colour controls;
- explorer details panel: copy SVG, copy code, framework tabs, SVG and PNG downloads;
- explorer: virtualised scrolling, catalogue ready time and memory, responsive layout;
- tablet viewport.

Partly covered elsewhere: `verify.sh` runs the explorer build with behaviour and axe checks in jsdom (`tests/acceptance/explorer.mjs`), and every Storybook story is rendered and compared in all four browser projects. Porting the remaining checks is planned for the next minor version, with baselines generated once and reviewed.
