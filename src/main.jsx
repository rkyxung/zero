import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import 'style/style.css';

createRoot(document.getElementByyId('app')).render(
  <StrictMode><App /></StrictMode>
)