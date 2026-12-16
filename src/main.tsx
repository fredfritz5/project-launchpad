
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './app';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Application root is missing');
const { pathname, search } = window.location;
const path = pathname.replace(/\/+$/, '') || '/';
const app = <App initialUrl={pathname + search} />;
if (root.dataset.prerenderPath === path && !search) hydrateRoot(root, app);
else createRoot(root).render(app);
