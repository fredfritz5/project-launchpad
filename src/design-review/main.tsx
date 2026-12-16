import { createRoot } from 'react-dom/client';
import './base.css';

const pages = {
  '/design-review': () => import('./review-index'),
  '/design-review/concept-a': () => import('./concept-a'),
  '/design-review/concept-b': () => import('./concept-b'),
  '/design-review/concept-c': () => import('./concept-c'),
};

const path = window.location.pathname.replace(/\/+$/, '');
const load = pages[path as keyof typeof pages] ?? pages['/design-review'];
// Each page is loaded on its own so that one concept's styles and fonts never reach another.
void load().then(({ default: Page }) => {
  createRoot(document.getElementById('root')!).render(<Page />);
});
