# Contributing to DXBMARK Icons

Thank you for helping. This guide explains how to ask for an icon, report a problem and send a change.

By taking part you agree to follow our [Code of Conduct](./CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug.** Something renders wrongly, a type is missing or an import fails. Use the *Bug report* issue form.
- **Request an icon.** Use the *Icon request* issue form. Search the catalogue first: the package already includes every Tabler icon.
- **Improve the docs.** Typos, clearer examples and missing guidance are always welcome as pull requests.
- **Improve the code.** Compatibility, accessibility, performance and security improvements are welcome. Open an issue first for larger changes.

## Questions and support

- **Usage questions and bugs:** open a GitHub issue so others can find the answer.
- **Technical support and Code of Conduct reports:** support@dxbmark.com.
- **Security problems:** follow [SECURITY.md](./SECURITY.md). Do not open a public issue.
- **General company enquiries:** info@dxbmark.com.

## Where icons come from

| Collection | Source | Where to change it |
| --- | --- | --- |
| Tabler outline and filled | Tabler Icons, pinned version, generated at build time | Upstream, at [tabler/tabler-icons](https://github.com/tabler/tabler-icons). We do not edit Tabler artwork here. |
| DXBMARK Core | `sources/dxbmark/core.mjs` | This repository. Design changes are reviewed by DXBMARK. |
| Premium Duotone colour roles | `scripts/lib/duotone.mjs` and per-icon roles in `sources/dxbmark/` | This repository. |
| Lucide compatibility | `sources/compat/lucide-map.mjs` | This repository. |

Third-party brand icons are never recoloured or redrawn. Requests to change them will be closed.

## Development

Requirements: Node.js 24 (see `.nvmrc`) and npm. CI also tests Node.js 22 and 26.

```bash
npm ci
npm run build          # generate the package into ./package
npm test               # unit tests
npm run lint           # ESLint
npm run check:package  # publint and "Are the types wrong?"
```

Never edit files in `package/dist` by hand. They are generated and will be overwritten.

## Design rules for DXBMARK icons

- 24 by 24 px grid, 2 px stroke, round caps and joins, no fills in outline.
- Duotone: every path has a role. `primary` is the structure, `secondary` is the accent. Do not colour paths at random or alternate colours by path order.
- Keep the meaning, geometry and optical balance of the original drawing.
- Check the icon at 16, 20, 24, 32, 48, 64, 96 and 192 px before you open a pull request.
- Brand colours: DXBMARK Navy `#0A1F46`, DXBMARK Orange `#F97E1B`.

## Pull requests

Every pull request is reviewed by a maintainer and must pass CI before it is merged. Nothing is merged automatically. Contributors do not get write access to the repository or publishing rights on npm.


1. Open an issue first for anything larger than a small fix, so we can agree the approach.
2. Create a branch from `main`.
3. Add a changeset: `npx changeset`, then describe the change in one sentence.
4. Make sure `npm run build`, `npm test`, `npm run lint` and `npm run check:package` pass.
5. If you changed README.template.md, rebuild README.md with `node scripts/readme-assets/build-readme.mjs` (see the comment at the top of the template).
6. Fill in the pull request template, including screenshots for any visual change.

## Naming

- Tabler icons keep their upstream names: `IconServer`, `IconHeartFilled`.
- DXBMARK icons use the `IconDx` prefix: `IconDxManagedHosting`.
- Names are stable. A rename ships with an alias and a deprecation note for at least one minor release.

## Licence of contributions

By contributing you agree that your contribution is licensed under the same terms as the part of the project it changes. See [LICENSE](./LICENSE).
