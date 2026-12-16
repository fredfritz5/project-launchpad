
import { renderToString } from 'react-dom/server';
import { App } from './app';
import { brand, metadata, pageTitles } from './content';

export const routes = Object.keys(pageTitles);
export function render(path: string) {
  return { html: renderToString(<App initialUrl={path} />), ...metadata(path), favicon: brand.favicon };
}
