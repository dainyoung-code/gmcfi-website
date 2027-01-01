import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import Admin from './Admin';

const Glossary = lazy(() => import('./Glossary'));
const path = window.location.pathname.replace(/\/+$/, '');

const page = path === '/admin' ? <Admin />
  : path === '/sanasto' ? <Suspense fallback={null}><Glossary /></Suspense>
  : <App />;

ReactDOM.createRoot(document.getElementById('root')).render(page);
