import { useEffect, useRef } from 'react';
import { useWidthSync as useWidthSyncContext } from '@/contexts/WidthSyncContext';

export const useWidthSync = (componentName: string, enabled: boolean = true) => {
  const { registerRef, unregisterRef, uploadZoneWidth } = useWidthSyncContext();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (enabled) {
      registerRef(componentName, ref);
      
      return () => {
        unregisterRef(componentName);
      };
    }
  }, [componentName, enabled, registerRef, unregisterRef]);

  // Reset width when disabled
  useEffect(() => {
    if (!enabled && ref.current) {
      ref.current.style.width = '';
      ref.current.style.maxWidth = '';
    }
  }, [enabled]);

  return { ref, uploadZoneWidth };
};