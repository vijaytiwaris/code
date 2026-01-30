// Application entry point

import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './store';
import { restoreAuthState } from './store/slices/authSlice';
import './styles/index.css';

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

