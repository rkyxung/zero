import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import '../styles/style.scss';

// 새로고침하면 브라우저가 전에 보던 스크롤 위치로 되돌려 놓는데, 그 기능을 끔 (항상 스플래시 → 히어로부터 시작)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
// 페이지 맨 위(히어로)로 이동
window.scrollTo(0, 0);

createRoot(document.getElementById('app')).render(
  <StrictMode><App /></StrictMode>
)

