import { useUIStore } from '../../stores/uiStore';
import { getDateRange } from '../../lib/dateUtils';
import { Button } from '../shared/Button';

export function DateFilter() {
  const { periodFilter, setPeriodFilter, setDateRange } = useUIStore();

  const handlePeriodChange = (period: 'all' | 'this-month' | 'last-month' | 'this-week') => {
    setPeriodFilter(period);
    const range = getDateRange(period);
    setDateRange(range);
  };

  return (
/*  */    <div className="flex flex-wrap items-center gap-2 bg-white/70 dark:bg-white/[0.06] p-2 rounded-2xl border border-black/5 dark:border-white/10 backdrop-blur-xl mb-4 shadow-sm">
      <span className="text-xs font-semibold text-slate-500 dark:text-white/60 uppercase tracking-wider ml-1 mr-1">Period:</span>
      <Button
        size="xs"
        variant={periodFilter === 'all' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('all')}
      >
        All
      </Button>
      <Button
        size="xs"
        variant={periodFilter === 'this-month' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('this-month')}
      >
        This Month
      </Button>
      <Button
        size="xs"
        variant={periodFilter === 'last-month' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('last-month')}
      >
        Last Month
      </Button>
      <Button
        size="xs"
        variant={periodFilter === 'this-week' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('this-week')}
      >
        This Week
      </Button>
    </div>
  );
}
