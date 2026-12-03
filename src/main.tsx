import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/ui/App';
import './index.css';

const host = document.getElementById('root');
if (!host) throw new Error('No #root in the document.');

createRoot(host).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
