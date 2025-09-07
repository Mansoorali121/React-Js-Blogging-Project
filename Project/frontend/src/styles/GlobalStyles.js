import { createGlobalStyle } from 'styled-components';

const GlobalStyles = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    line-height: 1.6;
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  body.light-theme {
    background-color: #ffffff;
    color: #000000;
  }

  body.dark-theme {
    background-color: #121212;
    color: #ffffff;
  }

  code {
    font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
      monospace;
  }

  .App {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .main-content {
    flex: 1;
    padding: 20px 0;
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .container-sm {
    max-width: 800px;
    margin: 0 auto;
    padding: 0 20px;
  }

  /* Button Styles */
  .btn {
    display: inline-block;
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    font-size: 16px;
    font-weight: 500;
    text-decoration: none;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s ease;
    min-width: 120px;
  }

  .btn-primary {
    background-color: #6200ee;
    color: white;
  }

  .btn-primary:hover {
    background-color: #5500d8;
    transform: translateY(-2px);
  }

  .btn-secondary {
    background-color: #018786;
    color: white;
  }

  .btn-secondary:hover {
    background-color: #016665;
    transform: translateY(-2px);
  }

  .btn-outline {
    background-color: transparent;
    border: 2px solid #6200ee;
    color: #6200ee;
  }

  .btn-outline:hover {
    background-color: #6200ee;
    color: white;
  }

  .btn-danger {
    background-color: #cf6679;
    color: white;
  }

  .btn-danger:hover {
    background-color: #b85560;
    transform: translateY(-2px);
  }

  .btn-sm {
    padding: 8px 16px;
    font-size: 14px;
    min-width: 80px;
  }

  .btn-lg {
    padding: 16px 32px;
    font-size: 18px;
    min-width: 160px;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none !important;
  }

  /* Form Styles */
  .form-group {
    margin-bottom: 20px;
  }

  .form-label {
    display: block;
    margin-bottom: 8px;
    font-weight: 500;
    color: inherit;
  }

  .form-input,
  .form-textarea,
  .form-select {
    width: 100%;
    padding: 12px 16px;
    border: 2px solid #e0e0e0;
    border-radius: 8px;
    font-size: 16px;
    transition: border-color 0.3s ease;
    background-color: inherit;
    color: inherit;
  }

  .form-input:focus,
  .form-textarea:focus,
  .form-select:focus {
    outline: none;
    border-color: #6200ee;
  }

  .form-textarea {
    min-height: 120px;
    resize: vertical;
  }

  .form-error {
    color: #cf6679;
    font-size: 14px;
    margin-top: 4px;
  }

  /* Dark theme form styles */
  body.dark-theme .form-input,
  body.dark-theme .form-textarea,
  body.dark-theme .form-select {
    border-color: #333333;
    background-color: #1e1e1e;
  }

  body.dark-theme .form-input:focus,
  body.dark-theme .form-textarea:focus,
  body.dark-theme .form-select:focus {
    border-color: #bb86fc;
  }

  /* Card Styles */
  .card {
    background-color: #ffffff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
    transition: all 0.3s ease;
  }

  .card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  }

  body.dark-theme .card {
    background-color: #1e1e1e;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.5);
  }

  body.dark-theme .card:hover {
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.7);
  }

  /* Grid Styles */
  .grid {
    display: grid;
    gap: 20px;
  }

  .grid-2 {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  }

  .grid-3 {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }

  /* Utility Classes */
  .text-center {
    text-align: center;
  }

  .text-left {
    text-align: left;
  }

  .text-right {
    text-align: right;
  }

  .mb-1 { margin-bottom: 0.5rem; }
  .mb-2 { margin-bottom: 1rem; }
  .mb-3 { margin-bottom: 1.5rem; }
  .mb-4 { margin-bottom: 2rem; }

  .mt-1 { margin-top: 0.5rem; }
  .mt-2 { margin-top: 1rem; }
  .mt-3 { margin-top: 1.5rem; }
  .mt-4 { margin-top: 2rem; }

  .p-1 { padding: 0.5rem; }
  .p-2 { padding: 1rem; }
  .p-3 { padding: 1.5rem; }
  .p-4 { padding: 2rem; }

  .flex {
    display: flex;
  }

  .flex-center {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .flex-between {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .flex-wrap {
    flex-wrap: wrap;
  }

  .gap-1 { gap: 0.5rem; }
  .gap-2 { gap: 1rem; }
  .gap-3 { gap: 1.5rem; }

  /* Loading Animation */
  .loading {
    display: inline-block;
    width: 20px;
    height: 20px;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #6200ee;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  /* Responsive */
  @media (max-width: 768px) {
    .container {
      padding: 0 15px;
    }

    .btn {
      padding: 10px 20px;
      font-size: 14px;
    }

    .card {
      padding: 16px;
    }

    .grid-2,
    .grid-3 {
      grid-template-columns: 1fr;
    }
  }

  /* Custom Scrollbar */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }

  ::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }

  body.dark-theme ::-webkit-scrollbar-track {
    background: #2a2a2a;
  }

  body.dark-theme ::-webkit-scrollbar-thumb {
    background: #555;
  }

  body.dark-theme ::-webkit-scrollbar-thumb:hover {
    background: #777;
  }
`;

export default GlobalStyles;
