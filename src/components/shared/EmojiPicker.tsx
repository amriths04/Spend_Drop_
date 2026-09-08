const EMOJIS = [
  '🍔', '🛍', '🚗', '💡', '🎬', '💰', '📦', '💵', '👥', '🏢',
  '💻', '📣', '🏛', '🏠', '✈️', '🏥', '📱', '🎓', '🎮', '🏋️',
  '💊', '🍕', '🍜', '☕', '🛒', '⛽', '🎁', '💳', '🏦', '📊',
];

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
}

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  return (
    <div className="grid grid-cols-10 gap-1">
      {EMOJIS.map(emoji => (
        <button
          key={emoji}
          onClick={() => onChange(emoji)}
          className={`text-2xl w-10 h-10 flex items-center justify-center rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${value === emoji ? 'bg-blue-100 ring-2 ring-blue-500 dark:bg-blue-900/30 dark:ring-blue-400' : ''}`}
          type="button"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
