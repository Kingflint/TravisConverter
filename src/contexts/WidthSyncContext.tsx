import React, { createContext, useContext, useRef, useState, useEffect, ReactNode } from 'react';

interface WidthSyncContextType {
  uploadZoneRef: React.RefObject<HTMLDivElement>;
  uploadZoneWidth: number;
  registerRef: (name: string, ref: React.RefObject<HTMLDivElement>) => void;
  unregisterRef: (name: string) => void;
  syncWidth: () => void;
}

const WidthSyncContext = createContext<WidthSyncContextType | null>(null);

export const useWidthSync = () => {
  const context = useContext(WidthSyncContext);
  if (!context) {
    throw new Error('useWidthSync must be used within a WidthSyncProvider');
  }
  return context;
};

interface WidthSyncProviderProps {
  children: ReactNode;
}

export const WidthSyncProvider: React.FC<WidthSyncProviderProps> = ({ children }) => {
  const uploadZoneRef = useRef<HTMLDivElement>(null);
  const [uploadZoneWidth, setUploadZoneWidth] = useState<number>(0);
  const [registeredRefs, setRegisteredRefs] = useState<Map<string, React.RefObject<HTMLDivElement>>>(new Map());

  const syncWidth = () => {
    if (uploadZoneRef.current) {
      const rect = uploadZoneRef.current.getBoundingClientRect();
      const newWidth = rect.width;
      setUploadZoneWidth(newWidth);
      
      // Apply width to all registered refs
      registeredRefs.forEach((ref) => {
        if (ref.current) {
          ref.current.style.width = `${newWidth}px`;
          ref.current.style.maxWidth = `${newWidth}px`;
        }
      });
    }
  };

  const registerRef = (name: string, ref: React.RefObject<HTMLDivElement>) => {
    setRegisteredRefs(prev => new Map(prev.set(name, ref)));
    
    // Apply current width immediately if available
    if (uploadZoneWidth > 0 && ref.current) {
      ref.current.style.width = `${uploadZoneWidth}px`;
      ref.current.style.maxWidth = `${uploadZoneWidth}px`;
    }
  };

  const unregisterRef = (name: string) => {
    setRegisteredRefs(prev => {
      const newMap = new Map(prev);
      newMap.delete(name);
      return newMap;
    });
  };

  // Set up observers and listeners
  useEffect(() => {
    let resizeObserver: ResizeObserver | null = null;
    
    if (uploadZoneRef.current) {
      // Initial measurement
      syncWidth();
      
      // Set up ResizeObserver for upload zone
      resizeObserver = new ResizeObserver(() => {
        syncWidth();
      });
      
      resizeObserver.observe(uploadZoneRef.current);
    }

    // Listen for window resize
    const handleResize = () => {
      setTimeout(syncWidth, 100); // Small delay to allow layout to settle
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const value: WidthSyncContextType = {
    uploadZoneRef,
    uploadZoneWidth,
    registerRef,
    unregisterRef,
    syncWidth
  };

  return (
    <WidthSyncContext.Provider value={value}>
      {children}
    </WidthSyncContext.Provider>
  );
};