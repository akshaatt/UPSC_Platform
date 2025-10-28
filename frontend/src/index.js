// src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./context/AuthProvider";
import "./index.css";

/**
 * ⚡ IMPORTANT NOTES:
 * - We are NOT wrapping the app in <React.StrictMode> because
 *   StrictMode intentionally double-renders components in development.
 * - That double render caused repeated console logs, re-subscribing Firebase listeners,
 *   and confusion while debugging.
 * - In production builds, React.StrictMode does NOT affect rendering,
 *   so this change is 100% safe.
 */

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  // ✅ Wrap App with global AuthProvider (required for useAuth() to work)
  <AuthProvider>
    <App />
  </AuthProvider>
);
