interface CrossButtonProps {
  onClick: () => void;
  className?: string;
  'aria-label'?: string;
}

export function CrossButton({
  onClick,
  className = '',
  'aria-label': ariaLabel = 'Close',
}: CrossButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`
        group
        flex h-4 w-4
        items-center justify-center
        rounded-full
        bg-[#ff5f57]
        transition-opacity duration-150
        hover:bg-[#ff3b30]
        focus:outline-none focus:ring-2 focus:ring-red-300 dark:focus:ring-red-700
        ${className}
      `.trim()}
    >
      <span
        className="
        text-[13px]
        leading-none
        text-gray-900 dark:text-white
        opacity-0
        group-hover:opacity-100
        transition-opacity duration-150
      "
      >
        ×
      </span>
    </button>
  );
}

export default CrossButton;