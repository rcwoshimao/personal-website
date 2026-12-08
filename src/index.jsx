import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/reset.css';
import App from './App';
import { fitToVisualViewport } from './services/viewport';

// Phones: the on-screen keyboard pushes the site up instead of covering it
fitToVisualViewport();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
