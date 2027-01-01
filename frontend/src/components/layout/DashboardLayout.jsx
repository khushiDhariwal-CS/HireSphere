import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  Bookmark,
  Calendar,
  Sparkles,
  Target,
  MessageSquare,
  Mail,
  Compass,
  TrendingUp,
  Users,
  ShieldAlert,
  BarChart3,
  Bell,
  LogOut,
  Menu,
  X,
  PlusCircle,
  Search,
} from 'lucide-react';
import { logoutUser } from '../../features/auth/authSlice';
import { fetchNotifications, clearNotifications } from '../../features/notifications/notificationSlice';
import { useSocket } from '../../hooks/useSocket';

const NAV_BY_ROLE = {
  candidate: [
    { group: 'Workspace', items: [
      { to: '/candidate', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/jobs', label: 'Find Jobs', icon: Search },
      { to: '/candidate/applications', label: 'Applications', icon: Briefcase },
      { to: '/candidate/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
      { to: '/candidate/interviews', label: 'Interviews', icon: Calendar },
    ]},
    { group: 'Profile & Resumes', items: [
      { to: '/candidate/profile', label: 'My Profile', icon: User },
      { to: '/candidate/resumes', label: 'Resumes', icon: FileText },
    ]},
    { group: 'AI Career Copilot', items: [
      { to: '/candidate/ai/gemini-demo', label: 'Gemini AI Lab', icon: Sparkles },
      { to: '/candidate/ai/resume-analyzer', label: 'Resume Analyzer', icon: Sparkles },
      { to: '/candidate/ai/job-matcher', label: 'Job Matcher', icon: Target },
      { to: '/candidate/ai/mock-interview', label: 'Mock Interview', icon: MessageSquare },
      { to: '/candidate/ai/cover-letter', label: 'Cover Letter', icon: Mail },
      { to: '/candidate/ai/skill-gap', label: 'Skill Gap', icon: TrendingUp },
      { to: '/candidate/ai/career-roadmap', label: 'Career Roadmap', icon: Compass },
    ]},
  ],
  recruiter: [
    { group: 'Hiring Hub', items: [
      { to: '/recruiter', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
      { to: '/recruiter/jobs/new', label: 'Post a Job', icon: PlusCircle },
      { to: '/recruiter/applicants', label: 'Applicants & AI', icon: Users },
      { to: '/recruiter/interviews', label: 'Interviews', icon: Calendar },
      { to: '/recruiter/analytics', label: 'Analytics', icon: BarChart3 },
    ]},
    { group: 'Organization', items: [
      { to: '/recruiter/profile', label: 'Company Profile', icon: User },
    ]},
  ],
  admin: [
    { group: 'Platform Governance', items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/users', label: 'Users & Roles', icon: Users },
      { to: '/admin/jobs', label: 'Job Moderation', icon: Briefcase },
      { to: '/admin/reports', label: 'Reports', icon: ShieldAlert },
    ]},
  ],
};

export const DashboardLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useSocket();

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications());
    }
  }, [user, dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearNotifications());
    navigate('/login');
  };

  const navGroups = NAV_BY_ROLE[user?.role] || [];
  const notificationsPath = `/${user?.role}/notifications`;

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/90">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900">
            HireSphere <span className="text-brand-600">AI</span>
          </span>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.group}>
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.group}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-brand-50 text-brand-700'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3 space-y-2">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 font-semibold text-sm">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="truncate text-xs capitalize text-slate-500">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-500 capitalize">
              {user?.role} Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={notificationsPath}
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 transition-colors"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
