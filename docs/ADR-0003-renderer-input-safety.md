# ADR-0003: Renderer input checks

Date: 10 December 2026. Status: accepted for 1.0.0-rc.1.

## Context

An independent review found that `absoluteStrokeWidth` with a CSS length such as `size="1em"` wrote `stroke-width="NaN"`, and that size `0` wrote `Infinity`. It also found that `toSvg()` wrote any extra attribute it was given, including event handlers such as `onload`, and accepted colours such as `url(https://…)` that make a browser fetch an external resource. Escaping attribute values alone does not make SVG safe.

## Decision

- One renderer (`src/core/render.js`) checks every input before any adapter sees it.
- Sizes are numbers or CSS lengths. Relative lengths with `absoluteStrokeWidth` use `vector-effect: non-scaling-stroke`. Anything else falls back to the defaults with a development warning.
- Package icon data is trusted. Caller input is treated as untrusted: unsafe colours fall back, extra attributes are limited to safe names, and icon data built elsewhere is reduced to basic shapes. Checks on icon data are cached per object, so package data is checked once.
- The renderer is documented as not being a general SVG sanitiser.

## Consequences

- Output never contains `NaN`, `Infinity`, event handlers, links or external references from caller input. 48 regression tests cover the cases.
- The shared renderer grew by about 1 KB gzip, a fixed cost per application.
