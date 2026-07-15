import { HashRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ChatProvider } from './context/ChatContext';
import { AppRoutes } from './routes/AppRoutes';

export default function App() {
  return (
    <HashRouter>
      <ThemeProvider>
        <ToastProvider>
          <ChatProvider>
            <AppRoutes />
          </ChatProvider>
        </ToastProvider>
      </ThemeProvider>
    </HashRouter>
  );
}
