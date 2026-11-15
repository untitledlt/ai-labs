import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@radix-ui/themes/styles.css';
import '@untitled/ui-kit/styles.css';
import './styles/global.css';
import { App } from './app';
import { migrateStorage } from './db/migrate-storage';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

migrateStorage()
  .then(() => {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  })
  .catch(() => {
    rootElement.textContent = 'AI Labs could not load your saved data. Reload the page to retry.';
  });
