import { useDroppable } from '@dnd-kit/core';
import type { Bucket } from '../../types';

interface BucketVisualProps {
  bucket: Bucket | null;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  count?: number;
}

export function BucketVisual({ bucket, size = 'md', showLabel = true, count }: BucketVisualProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: bucket?.id || 'uncategorized',
    data: { type: 'bucket', bucket },
  });

  const sizeConfig = {
    sm: { width: 56, height: 72, fontSize: 18, labelClass: 'text-[10px]' },
    md: { width: 80, height: 105, fontSize: 26, labelClass: 'text-xs' },
    lg: { width: 100, height: 132, fontSize: 32, labelClass: 'text-sm' },
  };

  const config = sizeConfig[size];
  const color = bucket?.color || '#fbbf24';
  const name = bucket?.name || 'Uncategorized';
  const emoji = bucket?.emoji || '📦';
  const isShopping = (bucket?.name || '').toLowerCase() === 'shopping';
  const isTransport = (bucket?.name || '').toLowerCase() === 'transport';
  const isIncome = (bucket?.name || '').toLowerCase() === 'income';
  const isFood = (bucket?.name || '').toLowerCase().includes('food');
  const isEntertainment = (bucket?.name || '').toLowerCase() === 'entertainment';
  const isBills = (bucket?.name || '').toLowerCase() === 'bills';

  const gradId = `bucket-grad-${bucket?.id || 'uncategorized'}`;

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col items-center justify-end flex-shrink-0 transition-all ${
        isOver ? 'scale-110 drop-shadow-xl ring-2 ring-blue-400 rounded-2xl' : 'drop-shadow-md'
      }`}
    >
      {isIncome ? (
        <img
          src="/images/income.png"
          alt="Income"
          width={config.width}
          height={config.height}
          className="overflow-visible object-contain"
        />
      ) : isShopping ? (
        <img
          src="/images/shopping-cart.png"
          alt="Shopping cart"
          width={config.width}
          height={config.height}
          className="overflow-visible object-contain"
        />
      ) : isTransport ? (
        <img
          src="/images/transport.png"
          alt="Transport"
          width={config.width}
          height={config.height}
          className="overflow-visible object-contain"
        />
      ) : isFood ? (
        <img
          src="/images/food.png"
          alt="Food"
          width={config.width}
          height={config.height}
          className="overflow-visible object-contain"
        />
      ) : isEntertainment ? (
        <img
          src="/images/entertainment.png"
          alt="Entertainment"
          width={config.width}
          height={config.height}
          className="overflow-visible object-contain"
        />
      ) : isBills ? (
        <img
          src="/images/bills.png"
          alt="Bills"
          width={config.width}
          height={config.height}
          className="overflow-visible object-contain"
        />
      ) : (
        <svg
          width={config.width}
          height={config.height}
          viewBox="0 0 100 120"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity="1" />
              <stop offset="50%" stopColor={color} stopOpacity="0.85" />
              <stop offset="100%" stopColor={color} stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <path
            d="M 32 24 C 32 10, 68 10, 68 24"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect x="12" y="20" width="76" height="10" rx="4" fill={color} />
          <path
            d="M 18 30 L 82 30 L 74 100 C 74 112, 26 112, 26 100 Z"
            fill={`url(#${gradId})`}
          />
          <path
            d="M 23 35 L 35 35 L 32 95 C 32 101, 28 101, 28 95 Z"
            fill="rgba(255,255,255,0.2)"
          />
          <path
            d="M 74 35 L 70 97 C 70 104, 67 104, 67 97 L 69 35 Z"
            fill="rgba(0,0,0,0.08)"
          />
          <text
            x="50"
            y="68"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={config.fontSize}
          >
            {emoji}
          </text>
        </svg>
      )}
      {showLabel && (
        <div className="flex items-center gap-1 mt-1">
          <span className={`font-medium text-gray-700 dark:text-gray-300 text-center truncate ${config.labelClass}`}>
            {name}
          </span>
          {count !== undefined && count > 0 && (
            <span className="text-[10px] bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full px-1.5 py-0.5">
              {count}
            </span>
          )}
        </div>
      )}
    </div>
  );
}