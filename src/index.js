import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initMockServer } from './api/mock';

// Вызываем функцию без каких-либо условий вокруг неё, чтобы линтер точно её увидел
initMockServer();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
