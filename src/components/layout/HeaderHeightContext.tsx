import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface HeaderHeightContextValue {
  headerHeight: number;
}

const HeaderHeightContext = createContext<HeaderHeightContextValue>({ headerHeight: 0 });

export function HeaderHeightProvider({ children }: { children: ReactNode }) {
  const [headerHeight, setHeaderHeight] = useState(0);
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const box = entry.borderBoxSize?.[0];
        setHeaderHeight(box ? box.inlineSize : entry.contentRect.height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <HeaderHeightContext.Provider value={{ headerHeight }}>
      {children}
    </HeaderHeightContext.Provider>
  );
}

export function useHeaderHeight() {
  return useContext(HeaderHeightContext);
}
