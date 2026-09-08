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
    <div className="flex items-center gap-2 bg-white p-2 rounded-lg border mb-4">
      <span className="text-sm font-medium text-gray-600 mr-2">Period:</span>
      <Button
        size="sm"
        variant={periodFilter === 'all' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('all')}
      >
        All
      </Button>
      <Button
        size="sm"
        variant={periodFilter === 'this-month' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('this-month')}
      >
        This Month
      </Button>
      <Button
        size="sm"
        variant={periodFilter === 'last-month' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('last-month')}
      >
        Last Month
      </Button>
      <Button
        size="sm"
        variant={periodFilter === 'this-week' ? 'primary' : 'secondary'}
        onClick={() => handlePeriodChange('this-week')}
      >
        This Week
      </Button>
    </div>
  );
}
