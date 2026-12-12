# Security policy

## Supported versions

Security fixes are released for the latest published minor version of `@dxbmark/icons`.

| Version | Supported |
| --- | --- |
| Latest minor | Yes |
| Older versions | No |

## Reporting a vulnerability

Please do not open a public issue, discussion or pull request for a security problem.

Report it privately through GitHub: open the **Security** tab of this repository and choose **Report a vulnerability**. Only the maintainers can see your report. This is the preferred channel.

If you cannot use GitHub, email support@dxbmark.com with the subject "Security report: @dxbmark/icons". Send a short description first and we will agree a private way to share the details. Never post vulnerability details in a public issue, discussion, pull request or social media post.

Please include:

- the affected version and entry point,
- steps to reproduce or a proof of concept,
- the impact you expect.

We will acknowledge your report, keep you updated while we investigate, and agree a disclosure date with you once a fix is ready. We credit reporters in the release notes unless you ask us not to.

## Scope

This package ships static SVG data, a small framework-independent renderer and thin framework adapters. It has no runtime dependencies and makes no network requests. Reports about the build toolchain (for example SVGO or other development dependencies) are welcome, though they do not affect installed users.

## Rendering untrusted input

Icon data shipped in this package is generated at build time and trusted. Anything a caller passes is treated as untrusted:

- `toSvg()` and every adapter escape attribute values and titles.
- Colours that could load an external resource or run code (`url()` pointing outside the document, `javascript:`, `data:`, CSS expressions, quotes or markup) are ignored and the default colour is used.
- Extra attributes passed to `toSvg()` are written only when the name is well formed and is not an event handler (`on*`), a link (`href`, `xlink:href`) or `style`.
- Icon data built outside this package is reduced to basic shapes (`path`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `rect`, `g`). Other elements and unsafe attributes are removed.
- Sizes and stroke widths that cannot render (negative, `NaN`, `Infinity`, unknown units) fall back to the defaults, so the output never contains `NaN` or `Infinity`.

The renderer is not a general SVG sanitiser. Do not use it to clean arbitrary third-party SVG files.

## How releases are protected

- Releases are built and submitted by GitHub Actions with npm Trusted Publishing. No long-lived npm token is stored anywhere.
- Every release is staged first and approved by a maintainer with two-factor authentication before it becomes public.
- Versions published from GitHub Actions carry npm provenance, so you can check which commit and workflow built them. The first version is staged by the owner by hand from the CI-tested tarball and has no provenance statement.
