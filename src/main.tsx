import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary
    title="Hra narazila na chybu"
    message="Došlo k neočekávané chybě při vykreslování. Zkuste prosím hru spustit znovu."
  >
    <App />
  </ErrorBoundary>,
);
