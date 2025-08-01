import { useEffect, useRef } from 'react';
import { logger } from '@/lib/logger';

interface PerformanceMetrics {
  pageLoadTime: number;
  firstContentfulPaint: number;
  largestContentfulPaint: number;
  cumulativeLayoutShift: number;
  firstInputDelay: number;
}

export const PerformanceMonitor = () => {
  const metricsRef = useRef<PerformanceMetrics>({
    pageLoadTime: 0,
    firstContentfulPaint: 0,
    largestContentfulPaint: 0,
    cumulativeLayoutShift: 0,
    firstInputDelay: 0,
  });

  useEffect(() => {
    // Track page load performance
    const trackPageLoad = () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigation) {
        metricsRef.current.pageLoadTime = navigation.loadEventEnd - navigation.loadEventStart;
        logger.info('Page load performance', { loadTime: metricsRef.current.pageLoadTime });
      }
    };

    // Track Core Web Vitals
    const trackCoreWebVitals = () => {
      // First Contentful Paint
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcp = entries[entries.length - 1];
        metricsRef.current.firstContentfulPaint = fcp.startTime;
        logger.info('First Contentful Paint', { fcp: metricsRef.current.firstContentfulPaint });
      });
      fcpObserver.observe({ entryTypes: ['paint'] });

      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lcp = entries[entries.length - 1];
        metricsRef.current.largestContentfulPaint = lcp.startTime;
        logger.info('Largest Contentful Paint', { lcp: metricsRef.current.largestContentfulPaint });
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // Cumulative Layout Shift
      const clsObserver = new PerformanceObserver((list) => {
        let cls = 0;
        for (const entry of list.getEntries()) {
          const layoutShiftEntry = entry as any;
          if (!layoutShiftEntry.hadRecentInput) {
            cls += layoutShiftEntry.value;
          }
        }
        metricsRef.current.cumulativeLayoutShift = cls;
        logger.info('Cumulative Layout Shift', { cls: metricsRef.current.cumulativeLayoutShift });
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });

      // First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fid = entries[entries.length - 1] as any;
        metricsRef.current.firstInputDelay = fid.processingStart - fid.startTime;
        logger.info('First Input Delay', { fid: metricsRef.current.firstInputDelay });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });
    };

    // Track user interactions
    const trackUserInteractions = () => {
      let firstInteraction = true;
      
      const trackInteraction = (event: Event) => {
        if (firstInteraction) {
          const now = performance.now();
          logger.info('First user interaction', { 
            event: event.type, 
            target: (event.target as HTMLElement)?.tagName,
            timestamp: now 
          });
          firstInteraction = false;
        }
      };

      document.addEventListener('click', trackInteraction);
      document.addEventListener('input', trackInteraction);
      document.addEventListener('scroll', trackInteraction);

      return () => {
        document.removeEventListener('click', trackInteraction);
        document.removeEventListener('input', trackInteraction);
        document.removeEventListener('scroll', trackInteraction);
      };
    };

    // Track form interactions
    const trackFormInteractions = () => {
      const forms = document.querySelectorAll('form');
      forms.forEach(form => {
        form.addEventListener('submit', (e) => {
          const formData = new FormData(form as HTMLFormElement);
          const formFields = Array.from(formData.keys());
          logger.info('Form submission', { 
            formId: form.id || 'unknown',
            fields: formFields,
            timestamp: performance.now()
          });
        });
      });
    };

    // Initialize tracking
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        trackPageLoad();
        trackCoreWebVitals();
        trackFormInteractions();
      });
    } else {
      trackPageLoad();
      trackCoreWebVitals();
      trackFormInteractions();
    }

    const cleanup = trackUserInteractions();

    return cleanup;
  }, []);

  return null; // This component doesn't render anything
};

export default PerformanceMonitor; 