import { Button } from '../shared/Button';
import { ThemeToggle } from '../shared/ThemeToggle';
import { useTransactionStore } from '../../stores/transactionStore';
import { useBucketStore } from '../../stores/bucketStore';
import { useUIStore } from '../../stores/uiStore';
import { exportToExcel, exportToCSV } from '../../lib/exporter';
import { useEffect, useState } from 'react';

type Tab = 'myspace' | 'buckets' | 'rules' | 'charts';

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
        background: 'rgba(255,255,255,0.55)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderBottom: '1px solid rgba(0,0,0,0.08)',
        color: 'rgba(15,23,42,0.9)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.4), 0 4px 20px rgba(0,0,0,0.05)',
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
        <Button size="xs" variant="glass" onClick={() => {}}>Help</Button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-medium tabular-nums opacity-70">
          {dateStr} {timeStr}
        </span>
        <Button size="xs" variant="glass" onClick={handleExportExcel}>Excel</Button>
        <Button size="xs" variant="glass" onClick={handleExportCSV}>CSV</Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
