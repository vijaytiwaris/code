// Application entry point

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './store';
import { restoreAuthState } from './store/slices/authSlice';
import './index.css'; // theme tokens (light default, dark via data-theme)
import './styles/index.css';
import { applyTheme, getStoredTheme } from './hooks/useTheme';

applyTheme(getStoredTheme());

// Restore authentication state from localStorage on app startup
store.dispatch(restoreAuthState());

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);

