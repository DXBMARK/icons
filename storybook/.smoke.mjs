var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// .smoke-entry.jsx
import { composeStories } from "@storybook/react-vite";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";

// stories/Collections.stories.jsx
var Collections_stories_exports = {};
__export(Collections_stories_exports, {
  Arrows: () => Arrows,
  BrandOutlineOnly: () => BrandOutlineOnly,
  Charts: () => Charts,
  Communication: () => Communication,
  Computers: () => Computers,
  CoreDuotone: () => CoreDuotone,
  CoreDuotoneDark: () => CoreDuotoneDark,
  CoreOutline: () => CoreOutline,
  Database: () => Database,
  Devices: () => Devices,
  Document: () => Document,
  Ecommerce: () => Ecommerce,
  Filled: () => Filled,
  System: () => System,
  default: () => Collections_stories_default
});
import * as Icons from "@dxbmark/icons";
import meta from "@dxbmark/icons/metadata";
import { jsx, jsxs } from "react/jsx-runtime";
var grid = (items, variant, bg = "#fff", color = "#0A1F46") => /* @__PURE__ */ jsx(
  "div",
  {
    style: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))",
      gap: 8,
      background: bg,
      padding: 12
    },
    children: items.map((c) => {
      const C = Icons[c.component];
      return /* @__PURE__ */ jsxs(
        "figure",
        {
          style: {
            margin: 0,
            textAlign: "center",
            font: "12px Inter,sans-serif",
            color: bg === "#fff" ? "#4b5b76" : "#c7d2e6"
          },
          children: [
            /* @__PURE__ */ jsx(C, { size: 32, variant, color }),
            /* @__PURE__ */ jsx("figcaption", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: c.label || c.name })
          ]
        },
        c.component
      );
    })
  }
);
var Collections_stories_default = {
  title: "Collections",
  parameters: {
    docs: {
      description: {
        component: "Approved DXBMARK design directions: A. Technology Outline and B. Premium Duotone, plus upstream Tabler Filled. The full catalogue is in the Icon Explorer."
      }
    }
  }
};
var cat = (c) => meta.icons.filter((i) => i.category === c);
var CoreOutline = { name: "DXBMARK Core: A. Technology Outline", render: () => grid(meta.dxbmark, "outline") };
var CoreDuotone = { name: "DXBMARK Core: B. Premium Duotone", render: () => grid(meta.dxbmark, "duotone") };
var CoreDuotoneDark = {
  name: "DXBMARK Core: B on navy",
  render: () => grid(meta.dxbmark, "duotone", "#0A1F46", "#FFFFFF")
};
var System = { render: () => grid(cat("System").slice(0, 120), "duotone") };
var Devices = { render: () => grid(cat("Devices").slice(0, 120), "duotone") };
var Database = { render: () => grid(cat("Database"), "duotone") };
var Computers = { render: () => grid(cat("Computers"), "duotone") };
var Charts = { render: () => grid(cat("Charts"), "duotone") };
var Communication = { render: () => grid(cat("Communication").slice(0, 120), "duotone") };
var Document = { render: () => grid(cat("Document").slice(0, 120), "duotone") };
var Ecommerce = { name: "E-commerce", render: () => grid(cat("E-commerce").slice(0, 120), "duotone") };
var Arrows = { render: () => grid(cat("Arrows").slice(0, 120), "duotone") };
var BrandOutlineOnly = {
  name: "Brand (outline only, not recoloured)",
  render: () => grid(cat("Brand").slice(0, 120), "outline")
};
var Filled = {
  render: () => grid(
    meta.icons.filter((i) => i.filled).slice(0, 120).map((i) => ({ ...i, component: i.component + "Filled" })),
    "filled"
  )
};

// stories/Duotone.stories.jsx
var Duotone_stories_exports = {};
__export(Duotone_stories_exports, {
  Content: () => Content,
  Detail: () => Detail,
  Dot: () => Dot,
  Manual: () => Manual,
  Marker: () => Marker,
  Modifier: () => Modifier,
  OffSlash: () => OffSlash,
  SingleColour: () => SingleColour,
  Sizes: () => Sizes,
  Tint: () => Tint,
  default: () => Duotone_stories_default
});
import * as Icons2 from "@dxbmark/icons";
import meta2 from "@dxbmark/icons/metadata";
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var LABEL = {
  modifier: "Modifier glyph is the accent (file-plus, bell-x)",
  "off-slash": 'The "off" slash is the accent',
  content: "Content inside a container is the accent",
  marker: "Small closed marker is the accent",
  dot: "Status dot is the accent",
  detail: "Secondary detail stroke is the accent",
  manual: "Chosen by hand in review",
  tint: "Single shape: 16% tint fill",
  mono: "Single-colour alternative",
  "uniform-mono": "Equal parts: single-colour alternative"
};
var Duotone_stories_default = {
  title: "Premium Duotone/Colour roles",
  parameters: {
    docs: {
      description: {
        component: `Duotone keeps Tabler geometry and applies colour roles: primary (navy) for structure, secondary (orange) for the part that carries the meaning, and an optional 16% secondary tint. Coverage: ${meta2.duotone.eligible} icons, ${meta2.duotone.twoColour} two-colour, ${meta2.duotone.tintOnly} tint, ${meta2.duotone.singleColourAlternative} single-colour alternative, ${meta2.duotone.excludedBrand} brand marks excluded.`
      }
    }
  }
};
var row = (cls) => () => /* @__PURE__ */ jsxs2("div", { children: [
  /* @__PURE__ */ jsxs2("p", { style: { font: "14px Inter,sans-serif" }, children: [
    LABEL[cls],
    " (",
    meta2.icons.filter((i) => i.duotone && i.duotone.class === cls).length,
    " icons)"
  ] }),
  /* @__PURE__ */ jsx2("div", { style: { display: "flex", flexWrap: "wrap", gap: 14 }, children: meta2.icons.filter((i) => i.duotone && i.duotone.class === cls).slice(0, 40).map((i) => {
    const C = Icons2[i.component];
    return /* @__PURE__ */ jsx2(C, { size: 36, variant: "duotone", color: "#0A1F46", title: i.name }, i.name);
  }) })
] });
var Modifier = { render: row("modifier") };
var OffSlash = { render: row("off-slash") };
var Content = { render: row("content") };
var Marker = { render: row("marker") };
var Dot = { render: row("dot") };
var Detail = { render: row("detail") };
var Manual = { render: row("manual") };
var Tint = { render: row("tint") };
var SingleColour = { render: row("mono") };
var Sizes = {
  name: "Sizes 16 to 192",
  render: () => /* @__PURE__ */ jsx2("div", { style: { display: "flex", gap: 20, alignItems: "end", flexWrap: "wrap" }, children: [16, 20, 24, 32, 48, 64, 96, 192].map((s) => /* @__PURE__ */ jsx2(Icons2.IconDxContainers, { size: s, variant: "duotone", color: "#0A1F46" }, s)) })
};

// stories/Frameworks.stories.jsx
var Frameworks_stories_exports = {};
__export(Frameworks_stories_exports, {
  Counts: () => Counts,
  Matrix: () => Matrix,
  Support: () => Support,
  default: () => Frameworks_stories_default
});
import meta3 from "@dxbmark/icons/metadata";
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var rows = [
  ["React / Next.js", "@dxbmark/icons", "Native, tested (SSR, Next.js build, TypeScript)"],
  ["Vue / Nuxt", "@dxbmark/icons/vue", "Native, tested (Vue SSR). Nuxt build not run separately"],
  ["Svelte 5", "@dxbmark/icons/svelte", "Native, tested (compile + SSR)"],
  ["SolidJS", "@dxbmark/icons/solid", "Native, tested (SSR compile)"],
  ["Preact", "@dxbmark/icons/preact", "Native, tested (render-to-string)"],
  ["Web Component", "@dxbmark/icons/element", "Native, tested in jsdom; use for Angular and plain HTML"],
  ["Astro", "@dxbmark/icons/astro", "Component shipped; Astro build not run"],
  ["React Native", "@dxbmark/icons/react-native", "Experimental: mock-tested only"],
  [
    "HTML, PHP, WordPress, Laravel, UltimaPress",
    "@dxbmark/icons/svg/*, sprite/*",
    "Framework-independent files, no JavaScript needed"
  ]
];
var Frameworks_stories_default = { title: "Guides/Framework support" };
var Matrix = {
  render: () => /* @__PURE__ */ jsxs3("table", { style: { font: "14px Inter,sans-serif", borderCollapse: "collapse" }, children: [
    /* @__PURE__ */ jsx3("thead", { children: /* @__PURE__ */ jsx3("tr", { children: ["Framework", "Import", "Status"].map((h2) => /* @__PURE__ */ jsx3("th", { style: { textAlign: "left", borderBottom: "1px solid #ccd", padding: 8 }, children: h2 }, h2)) }) }),
    /* @__PURE__ */ jsx3("tbody", { children: rows.map((r) => /* @__PURE__ */ jsx3("tr", { children: r.map((c, i) => /* @__PURE__ */ jsx3("td", { style: { borderBottom: "1px solid #eef", padding: 8 }, children: i === 1 ? /* @__PURE__ */ jsx3("code", { children: c }) : c }, i)) }, r[0])) })
  ] })
};
var Counts = {
  render: () => /* @__PURE__ */ jsx3("pre", { style: { font: "13px ui-monospace,monospace" }, children: JSON.stringify(meta3.counts, null, 2) })
};
var contacts = [
  ["Questions, bugs, icon requests", "GitHub Issues or support@dxbmark.com"],
  ["Security issues", "GitHub Private Vulnerability Reporting, or support@dxbmark.com. Never in public issues."],
  ["Code of Conduct", "support@dxbmark.com"],
  ["General enquiries about DXBMARK LLC", "info@dxbmark.com"]
];
var Support = {
  render: () => /* @__PURE__ */ jsx3("table", { style: { font: "14px Inter,sans-serif", borderCollapse: "collapse" }, children: /* @__PURE__ */ jsx3("tbody", { children: contacts.map((r) => /* @__PURE__ */ jsx3("tr", { children: r.map((c, i) => /* @__PURE__ */ jsx3("td", { style: { borderBottom: "1px solid #eef", padding: 8, fontWeight: i ? 400 : 600 }, children: c }, i)) }, r[0])) }) })
};

// stories/Icon.stories.jsx
var Icon_stories_exports = {};
__export(Icon_stories_exports, {
  AbsoluteStroke: () => AbsoluteStroke,
  BrandMarkStaysAsDrawn: () => BrandMarkStaysAsDrawn,
  DxbmarkCore: () => DxbmarkCore,
  Filled: () => Filled2,
  Home: () => Home,
  Monochrome: () => Monochrome,
  OnNavy: () => OnNavy,
  TablerIconDuotone: () => TablerIconDuotone,
  TablerIconOutline: () => TablerIconOutline,
  default: () => Icon_stories_default
});
import {
  IconFilePlus,
  IconHome,
  IconServerCog,
  IconBrandGithub,
  IconHomeFilled,
  IconDxManagedHosting
} from "@dxbmark/icons";
import { jsx as jsx4 } from "react/jsx-runtime";
var variants = { control: "inline-radio", options: ["outline", "duotone", "filled"] };
var Icon_stories_default = {
  title: "Components/Icon props",
  component: IconFilePlus,
  args: {
    size: 48,
    color: "#0A1F46",
    strokeWidth: 2,
    absoluteStrokeWidth: false,
    variant: "duotone",
    primaryColor: "#0A1F46",
    secondaryColor: "#F97E1B",
    title: "Add file"
  },
  argTypes: {
    variant: variants,
    color: { control: "color" },
    primaryColor: { control: "color" },
    secondaryColor: { control: "color" },
    size: { control: { type: "range", min: 16, max: 192, step: 4 } },
    strokeWidth: { control: { type: "range", min: 1, max: 3, step: 0.25 } }
  },
  parameters: {
    docs: {
      description: {
        component: "Every React component takes the same props. `variant` accepts only what the icon supports; anything else renders the default variant and warns once in development."
      }
    }
  }
};
var TablerIconDuotone = {};
var TablerIconOutline = { args: { variant: "outline" } };
var Monochrome = { args: { variant: "duotone", primaryColor: "#111111", secondaryColor: "#111111" } };
var OnNavy = {
  args: { color: "#FFFFFF", primaryColor: "#FFFFFF" },
  globals: { backgrounds: { value: "navy" } }
};
var DxbmarkCore = { render: (a) => /* @__PURE__ */ jsx4(IconDxManagedHosting, { ...a, title: "Managed Hosting" }) };
var Filled2 = { render: (a) => /* @__PURE__ */ jsx4(IconHomeFilled, { size: a.size, color: a.color, title: "Home" }) };
var BrandMarkStaysAsDrawn = {
  render: (a) => /* @__PURE__ */ jsx4(IconBrandGithub, { ...a, title: "GitHub" }),
  parameters: {
    docs: {
      description: {
        story: "Brand icons support outline only. Asking for duotone renders the outline and warns in development."
      }
    }
  }
};
var AbsoluteStroke = {
  render: (a) => /* @__PURE__ */ jsx4("div", { style: { display: "flex", gap: 24, alignItems: "end" }, children: [16, 24, 48, 96].map((s) => /* @__PURE__ */ jsx4(IconServerCog, { ...a, size: s, absoluteStrokeWidth: true }, s)) })
};
var Home = { render: (a) => /* @__PURE__ */ jsx4(IconHome, { ...a }) };

// .smoke-entry.jsx
var n = 0;
var fail = 0;
for (const [file, mod] of [["Collections.stories.jsx", Collections_stories_exports], ["Duotone.stories.jsx", Duotone_stories_exports], ["Frameworks.stories.jsx", Frameworks_stories_exports], ["Icon.stories.jsx", Icon_stories_exports]]) {
  for (const [name, Story] of Object.entries(composeStories(mod))) {
    try {
      const html = renderToStaticMarkup(h(Story));
      if (!html.includes("<svg") && !html.includes("<table") && !html.includes("<pre")) throw new Error("empty");
      n++;
    } catch (e) {
      fail++;
      console.log("FAIL", file, name, e.message);
    }
  }
}
console.log(n + " stories rendered, " + fail + " failed");
process.exit(fail ? 1 : 0);
