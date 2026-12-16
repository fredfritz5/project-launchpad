
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { render, routes } from '../.prerender/entry-server.js';

const template = await readFile('dist/index.html', 'utf8');
const escape = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

await writeFile('dist/preview-shell.html', template);
for (const route of routes) {
  const { html, title, description, canonical, favicon } = render(route);
  const output = template
    .replace('<div id="root"></div>', () => '<div id="root" data-prerender-path="' + escape(route) + '">' + html + '</div>')
    .replace(/<title>.*?<\/title>/, () => '<title>' + escape(title) + '</title>')
    .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]+/g, (_, prefix) => prefix + escape(description))
    .replace(/(<meta property="og:title" content=")[^"]+/, (_, prefix) => prefix + escape(title))
    .replace('href="/trigon-mark.png"', () => 'href="' + escape(favicon) + '"')
    .replace('</head>', () => canonical ? '<link rel="canonical" href="' + escape(canonical) + '" /><meta property="og:url" content="' + escape(canonical) + '" /></head>' : '</head>');
  if (route === '/404') {
    await writeFile('dist/404.html', output);
  } else {
    const directory = join('dist', route.slice(1));
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, 'index.html'), output);
  }
}
console.log('Prerendered ' + routes.length + ' public pages.');
