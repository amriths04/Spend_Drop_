import { useUIStore } from '../../stores/uiStore';

export function ThemeToggle() {
  const darkMode = useUIStore((state) => state.darkMode);
  const setDarkMode = useUIStore((state) => state.setDarkMode);

  const activeClasses =
    'bg-[color:rgba(255,255,255,0.25)] dark:bg-[color:rgba(255,255,255,0.12)] text-[color:rgba(15,23,42,0.9)] dark:text-[color:rgba(255,255,255,0.92)]';
  const inactiveClasses =
    'text-[color:rgba(15,23,42,0.5)] dark:text-[color:rgba(255,255,255,0.5)] hover:text-[color:rgba(15,23,42,0.9)] dark:hover:text-[color:rgba(255,255,255,0.92)]';

  return (
    <div
      className="inline-flex items-center rounded-md border border-[color:rgba(0,0,0,0.08)] dark:border-[color:rgba(255,255,255,0.08)]"
      role="group"
    >
      <button
        type="button"
        aria-pressed={!darkMode}
        onClick={() => setDarkMode(false)}
        className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
          !darkMode ? activeClasses : inactiveClasses
        }`}
      >
        L
      </button>
      <button
        type="button"
        aria-pressed={darkMode}
        onClick={() => setDarkMode(true)}
        className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
          darkMode ? activeClasses : inactiveClasses
        }`}
      >
        D
      </button>
    </div>
  );
}
