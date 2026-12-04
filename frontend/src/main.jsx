import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { prefetchBootstrap } from './services/dataCache';
import './index.css';

// Start loading site data right away (before React mounts). This also wakes a sleeping
// backend a moment earlier than waiting for the first component to ask for data.
if (!window.location.pathname.startsWith('/admin')) {
  prefetchBootstrap().catch(() => {
    /* pages show their own empty/error state and retry on their next visit */
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
