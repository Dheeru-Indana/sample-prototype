import { Outlet } from 'react-router';
import { AppProvider } from '../context/AppContext';
import { Toaster } from '../components/ui/sonner';
import { AIAssistant } from '../components/AIAssistant';

export default function Root() {
  return (
    <AppProvider>
      <div className="min-h-screen">
        <Outlet />
        <AIAssistant />
      </div>
      <Toaster />
    </AppProvider>
  );
}

