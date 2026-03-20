import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { Button } from './ui/button';
import { Shield, LayoutDashboard, Map, FileText, AlertTriangle, TrendingUp, ArrowLeft } from 'lucide-react';
import { cn } from './ui/utils';

export function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
    { path: '/admin/heat-map', label: 'Heat Map', icon: Map },
    { path: '/admin/claims-pipeline', label: 'Claims', icon: FileText },
    { path: '/admin/fraud-review', label: 'Fraud Review', icon: AlertTriangle },
    { path: '/admin/analytics', label: 'Analytics', icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-semibold">Kavacham</h2>
              <p className="text-xs text-muted-foreground">Admin Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Button
                key={item.path}
                variant={isActive ? 'secondary' : 'ghost'}
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full justify-start gap-3',
                  isActive && 'bg-primary/10 text-primary hover:bg-primary/15'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        {/* Back to App */}
        <div className="p-4 border-t border-border">
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="w-full justify-start gap-3"
          >
            <ArrowLeft className="w-5 h-5" />
            Worker App
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
