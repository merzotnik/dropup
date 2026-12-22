import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { CatalogProvider } from './data/CatalogContext.jsx';
import { CabinetProvider } from './cabinet/CabinetContext.jsx';
import './styles/global.scss';

// Точка входу: React монтує App у div#root з index.html.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CatalogProvider>
        <CabinetProvider>
          <App />
        </CabinetProvider>
      </CatalogProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
