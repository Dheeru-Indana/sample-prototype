import { Outlet } from 'react-router';
import { AppProvider } from '../context/AppContext';
import { Toaster } from '../components/ui/sonner';

export default function Root() {
  return (
    <AppProvider>
      <div className="min-h-screen">
        <Outlet />
      </div>
      <Toaster />
    </AppProvider>
  );
}
