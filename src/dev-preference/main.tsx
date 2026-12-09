import React from 'react';
import { createRoot } from 'react-dom/client';
import { PreferencePreview } from './PreferencePreview';
import '../styles.css';
import '../results-and-modals.css';
import '../reactions.css';
import './preference.css';

// Deliberately not imported by src/main.tsx: the review server is the only entry.
// A normal/hosted build cannot select this flow or write preference votes.
if (import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
  createRoot(document.getElementById('root')!).render(<React.StrictMode><PreferencePreview /></React.StrictMode>);
}
