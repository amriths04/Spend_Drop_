const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e',
  '#6b7280', '#78350f', '#365314', '#164e63', '#1e3a8a', '#4c1d95',
];

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {COLORS.map(color => (
        <button
          key={color}
          onClick={() => onChange(color)}
          className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${value === color ? 'border-gray-800 dark:border-gray-100 scale-110' : 'border-transparent'}`}
          style={{ backgroundColor: color }}
          type="button"
        />
      ))}
    </div>
  );
}
