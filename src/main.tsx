import { initAnalytics } from './analytics';
void initAnalytics();
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./results-and-modals.css";
import "./reactions.css";
import "./silk.css";

const root = createRoot(document.getElementById("root")!);
// This separate, loopback-only walkthrough is removed from release builds.
// Hosted /create uses the shared flow inside the real App shell.
if (import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && location.pathname === '/create-preview') {
  import('./dev-upload/UploadPreview').then(({ default: UploadPreview }) => {
    root.render(<React.StrictMode><UploadPreview /></React.StrictMode>);
  });
} else {
  root.render(<React.StrictMode><App /></React.StrictMode>);
}

// Only register on secure builds. Leave the development server uncontrolled.
if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/sw.js').catch(() => {
    // Online voting still works when the browser blocks offline recovery.
  });
}
