import { composeStories } from '@storybook/react-vite'; import { renderToStaticMarkup } from 'react-dom/server'; import { createElement as h } from 'react';
import * as S0 from './stories/Collections.stories.jsx';
import * as S1 from './stories/Duotone.stories.jsx';
import * as S2 from './stories/Frameworks.stories.jsx';
import * as S3 from './stories/Icon.stories.jsx';
let n = 0, fail = 0; for (const [file, mod] of [['Collections.stories.jsx', S0],['Duotone.stories.jsx', S1],['Frameworks.stories.jsx', S2],['Icon.stories.jsx', S3]]) { for (const [name, Story] of Object.entries(composeStories(mod))) { try { const html = renderToStaticMarkup(h(Story)); if (!html.includes('<svg') && !html.includes('<table') && !html.includes('<pre')) throw new Error('empty'); n++; } catch (e) { fail++; console.log('FAIL', file, name, e.message); } } }
console.log(n + ' stories rendered, ' + fail + ' failed'); process.exit(fail ? 1 : 0);