import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import "./index.css";

// Register service worker for installable app support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const base = new URL(document.baseURI).pathname.replace(/\/$/, '');
    navigator.serviceWorker.register(base + '/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={new URL(document.baseURI).pathname.replace(/\/$/, "")}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
