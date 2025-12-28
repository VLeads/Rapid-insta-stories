/**
 * Main Entry Point
 * 
 * This is the entry point of the React application.
 * It's the first file that runs when the app loads.
 * 
 * What it does:
 * 1. Finds the root HTML element in index.html
 * 2. Creates a React root
 * 3. Renders the App component into the DOM
 * 4. Wraps App in StrictMode for development warnings
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';  // Import global styles
import App from './App';  // Import the main App component

// Get the root div element from index.html
// The '!' tells TypeScript we're sure this element exists
const rootElement = document.getElementById('root')!;

// Create a React root (React 18+ way of rendering)
// This is the new API that replaces ReactDOM.render
const root = createRoot(rootElement);

// Render the App component
// StrictMode is a development tool that:
// - Highlights potential problems
// - Checks for deprecated APIs
// - Helps identify side effects
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
