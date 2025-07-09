import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { SisenseContextProvider } from "@sisense/sdk-ui";

// Debug environment variables
console.log('REACT_APP_INSTANCE_URL:', process.env.REACT_APP_INSTANCE_URL);
console.log('REACT_APP_TOKEN:', process.env.REACT_APP_TOKEN ? 'Token is present' : 'Token is missing');

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <SisenseContextProvider
      url={process.env.REACT_APP_INSTANCE_URL}
      token={process.env.REACT_APP_TOKEN}
      enableSilentPreAuth={false}
    >
      <App />
    </SisenseContextProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
