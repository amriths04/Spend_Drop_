import { Button } from '../shared/Button';
import { ThemeToggle } from '../shared/ThemeToggle';
import { HeaderHeightProvider } from './HeaderHeightContext';
import { useTransactionStore } from '../../stores/transactionStore';
import { useBucketStore } from '../../stores/bucketStore';
import { exportToExcel, exportToCSV } from '../../lib/exporter';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';

type Tab = 'myspace' | 'buckets' | 'rules' | 'charts' | 'help' | 'calendar' | 'profile';

interface HeaderProps {
  currentTab: Tab;
}

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

const NAV_ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: 'myspace', label: 'My Space', icon: '📂' },
  { id: 'buckets', label: 'Buckets', icon: '📦' },
  { id: 'rules', label: 'Rules', icon: '⚡' },
  { id: 'charts', label: 'Charts', icon: '📈' },
  { id: 'help', label: 'Help', icon: '💡' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'profile', label: 'Profile', icon: '👤' },
];

export function Header({ currentTab }: HeaderProps) {
  const { transactions } = useTransactionStore();
  const { buckets } = useBucketStore();
  const navigate = useNavigate();
  const now = useClock();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const headerRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    if (drawerOpen) window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [drawerOpen]);

  const handleExportExcel = () => {
    exportToExcel(transactions, buckets);
  };

  const handleExportCSV = () => {
    exportToCSV(transactions, buckets);
  };

  const handleNavClick = (tab: Tab) => {
    navigate(`/${tab}`);
    setDrawerOpen(false);
  };

  const macFontFamily =
    "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Icons', 'Helvetica Neue', Helvetica, Arial, sans-serif";

  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateParts = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }).split(', ');
  const dateStr = dateParts.join(' ');

  return (
    <HeaderHeightProvider>
      <header
        ref={headerRef}
        className="shrink-0 relative z-50 px-2 flex items-center justify-between h-12 md:h-[26px] bg-transparent border-b border-black/10 dark:border-white/10"
        style={{ fontFamily: macFontFamily }}
      >
        {/* Desktop: full horizontal nav */}
        <div className="hidden md:flex items-center gap-1">
          <span className="text-[15px] font-medium tracking-tight text-slate-900 dark:text-white">SpendDrop</span>
          <span className="w-2" />
          {NAV_ITEMS.map((item) => (
            <Button
              key={item.id}
              size="xs"
              variant="glass"
              active={currentTab === item.id}
              onClick={() => navigate(`/${item.id}`)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-2">
          <span className="text-[11px] font-medium tabular-nums whitespace-nowrap shrink-0 text-slate-800/85 dark:text-white/85">
            {dateStr} {timeStr}
          </span>
          <Button
            size="xs"
            variant="glass"
            onClick={handleExportExcel}
            leftIcon={
              <svg className="w-3 h-3 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
          >
            Excel
          </Button>
          <Button
            size="xs"
            variant="glass"
            onClick={handleExportCSV}
            leftIcon={
              <svg className="w-3 h-3 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            }
          >
            CSV
          </Button>
          <ThemeToggle />
        </div>

        {/* Mobile: hamburger + brand */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 rounded-lg text-slate-600 dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label="Open menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-[15px] font-medium tracking-tight text-slate-900 dark:text-white">SpendDrop</span>
        </div>
        <div className="flex md:hidden items-center gap-1">
          <ThemeToggle />
        </div>
      </header>

      {/* Mobile drawer */}
      {drawerOpen && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm md:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-64 max-w-[80vw] h-full bg-white/95 dark:bg-slate-900/95 border-r border-slate-200 dark:border-white/10 p-4 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top: brand + close */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-bold text-slate-900 dark:text-white">SpendDrop</span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-white/60 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                  aria-label="Close menu"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Nav links */}
              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      currentTab === item.id
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                        : 'text-slate-600 dark:text-white/70 hover:bg-black/5 dark:hover:bg-white/10'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Bottom: export + theme */}
            <div className="flex flex-col gap-3 pt-4 border-t border-black/5 dark:border-white/10">
              <div className="flex gap-2">
                <Button size="sm" variant="glass" onClick={handleExportExcel} className="flex-1">Excel</Button>
                <Button size="sm" variant="glass" onClick={handleExportCSV} className="flex-1">CSV</Button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-white/50">Theme</span>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </HeaderHeightProvider>
  );
}