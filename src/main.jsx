import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import Admin from './Admin';

// Sanasto-sovellus (/sanasto) on oma sivunsa: sanasto.html ja src/sanasto.jsx.
const path = window.location.pathname.replace(/\/+$/, '');

ReactDOM.createRoot(document.getElementById('root')).render(path === '/admin' ? <Admin /> : <App />);
