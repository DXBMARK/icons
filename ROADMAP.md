# Roadmap

This roadmap shows direction, not promised dates. DXBMARK maintains the project with a small team and plans work as capacity allows.

## Now: 1.0.x

- `1.0.0`: the first stable release, with the release candidate's renderer fixes, input checks, reproducible tarball and two-tier CI, as described in the [changelog](./CHANGELOG.md).
- `1.0.1`: publication consistency. The package README shows the live npm badge and the official site, and the package is published from GitHub Actions through npm Trusted Publishing with provenance.
- Browser, visual and accessibility tests in Chromium, Firefox and WebKit in GitHub Actions on every release tag, with reviewed screenshot baselines.
- Documentation site and Icon Explorer at https://icons.dxbmark.com/.

## Next

- A native Angular component (today Angular uses the `<dx-icon>` Web Component).
- React Native tested on iOS and Android devices. Until then the adapter stays experimental.
- More DXBMARK Core icons for managed services, chosen from issue requests.
- Documentation site at icons.dxbmark.com.

## Later

- Tracking new Tabler Icons releases on a regular cycle, with review of every new icon's duotone roles. See [docs/upstream-sync.md](./docs/upstream-sync.md).
- Exploring a design-tool library (for example Figma) built from the same source.

## Not planned

- A web font. SVG components, files and sprites cover the same needs with better accessibility.
- Recolouring or redrawing third-party brand icons.
- Additional design directions beyond Technology Outline and Premium Duotone.

Suggestions are welcome as [issues](https://github.com/DXBMARK/icons/issues).
