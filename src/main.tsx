import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global auto-hide scrollbar controller
if (typeof window !== 'undefined') {
  let scrollTimeout: number;
  const onScrollActivity = () => {
    document.documentElement.classList.add('is-scrolling');
    window.clearTimeout(scrollTimeout);
    scrollTimeout = window.setTimeout(() => {
      document.documentElement.classList.remove('is-scrolling');
    }, 1000);
  };

  window.addEventListener('scroll', onScrollActivity, { passive: true, capture: true });

  // Reveal thumb if cursor approaches right edge of screen
  window.addEventListener(
    'mousemove',
    (e) => {
      if (window.innerWidth - e.clientX <= 14) {
        onScrollActivity();
      }
    },
    { passive: true }
  );
}

createRoot(document.getElementById('root')!).render(<App />);
