import { createRoot } from 'react-dom/client';
import './base.css';

const pages = {
  '/design-review': () => import('./review-index'),
  '/design-review/concept-a': () => import('./concept-a'),
  '/design-review/concept-b': () => import('./concept-b'),
  '/design-review/concept-c': () => import('./concept-c'),
};

const path = window.location.pathname.replace(/\/+$/, '');
const a2 = () => import('./a2/app');
const a3 = () => import('./a3');
const load = path === '/design-review/a3' || path.startsWith('/design-review/a3/') ? a3
  : path === '/design-review/a2' || path.startsWith('/design-review/a2/') ? a2
  : pages[path as keyof typeof pages] ?? pages['/design-review'];
// Each page is loaded on its own so that one concept's styles and fonts never reach another.
void load().then(({ default: Page }) => {
  createRoot(document.getElementById('root')!).render(<Page />);
});
