import { MouseEvent, PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

const HOLD_DURATION_MS = 15000;
const PROGRESS_REVEAL_DELAY_MS = 2500;

interface UseLogoAdminHoldOptions {
  onTrigger: () => void;
}

export function useLogoAdminHold({ onTrigger }: UseLogoAdminHoldOptions) {
  const [holdProgress, setHoldProgress] = useState(0);
  const startRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const onTriggerRef = useRef(onTrigger);

  useEffect(() => {
    onTriggerRef.current = onTrigger;
  }, [onTrigger]);

  const stopHold = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    startRef.current = null;
    setHoldProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      stopHold();
      suppressClickRef.current = false;
      const startTime = Date.now();
      startRef.current = startTime;

      const handleGlobalEnd = () => {
        if (startRef.current !== null && Date.now() - startRef.current >= 450) {
          suppressClickRef.current = true;
        }
        stopHold();
        window.removeEventListener('pointerup', handleGlobalEnd);
        window.removeEventListener('pointercancel', handleGlobalEnd);
        window.removeEventListener('blur', handleGlobalEnd);
      };

      window.addEventListener('pointerup', handleGlobalEnd);
      window.addEventListener('pointercancel', handleGlobalEnd);
      window.addEventListener('blur', handleGlobalEnd);

      timerRef.current = window.setInterval(() => {
        if (startRef.current === null) return;
        const elapsed = Date.now() - startRef.current;

        if (elapsed >= HOLD_DURATION_MS) {
          suppressClickRef.current = true;
          stopHold();
          window.removeEventListener('pointerup', handleGlobalEnd);
          window.removeEventListener('pointercancel', handleGlobalEnd);
          window.removeEventListener('blur', handleGlobalEnd);
          onTriggerRef.current();
          return;
        }

        if (elapsed >= PROGRESS_REVEAL_DELAY_MS) {
          const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100);
          setHoldProgress(pct);
        }
      }, 100);
    },
    [stopHold]
  );

  const shouldSuppressClick = useCallback((event: MouseEvent<HTMLElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      suppressClickRef.current = false;
      return true;
    }
    return false;
  }, []);

  return {
    holdProgress,
    handlePointerDown,
    shouldSuppressClick,
  };
}
