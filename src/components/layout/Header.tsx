import { Button } from '../shared/Button';
import { ThemeToggle } from '../shared/ThemeToggle';
import { useTransactionStore } from '../../stores/transactionStore';
import { useBucketStore } from '../../stores/bucketStore';
import { useUIStore } from '../../stores/uiStore';
import { exportToExcel, exportToCSV } from '../../lib/exporter';
import { useEffect, useState } from 'react';

type Tab = 'myspace' | 'buckets' | 'rules' | 'charts' | 'help';

interface HeaderProps {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
}

function useClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function Header({ currentTab, onTabChange }: HeaderProps) {
  const { transactions } = useTransactionStore();
  const { buckets } = useBucketStore();
  const darkMode = useUIStore((state) => state.darkMode);
  const now = useClock();

  const handleExportExcel = () => {
    exportToExcel(transactions, buckets);
  };

  const handleExportCSV = () => {
    exportToCSV(transactions, buckets);
  };

  const headerStyle: React.CSSProperties = darkMode
    ? {
        background: 'rgba(24,24,24,0.55)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        color: 'rgba(255,255,255,0.92)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.04), 0 8px 32px rgba(0,0,0,0.35)',
      }
    : {
        background: 'rgba(239,246,255,0.78)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(59,130,246,0.18)',
        color: 'rgba(15,23,42,0.9)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.7), 0 4px 20px rgba(30,58,138,0.08)',
      };

  const macFontFamily =
    "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'SF Pro Icons', 'Helvetica Neue', Helvetica, Arial, sans-serif";

  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const dateParts = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }).split(', ');
  const dateStr = dateParts.join(' ');

  return (
      <header
        className="fixed top-0 left-0 right-0 z-50 h-[26px] px-2 flex items-center justify-between"
        style={{ ...headerStyle, fontFamily: macFontFamily }}
      >
        <div className="flex items-center gap-1">
          <span className="text-[15px] font-medium tracking-tight" style={{ color: darkMode ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.9)' }}>SpendDrop</span>
        <span className="w-2" />
        <Button size="xs" variant="glass" active={currentTab === 'myspace'} onClick={() => onTabChange('myspace')}>My Space</Button>
        <Button size="xs" variant="glass" active={currentTab === 'buckets'} onClick={() => onTabChange('buckets')}>Buckets</Button>
        <Button size="xs" variant="glass" active={currentTab === 'rules'} onClick={() => onTabChange('rules')}>Rules</Button>
        <Button size="xs" variant="glass" active={currentTab === 'charts'} onClick={() => onTabChange('charts')}>Charts</Button>
        <Button size="xs" variant="glass" active={currentTab === 'help'} onClick={() => onTabChange('help')}>Help</Button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-medium tabular-nums opacity-70">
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
    </header>
  );
}
