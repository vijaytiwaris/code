/**
 * Performance Monitoring Utilities
 * 
 * Tracks Core Web Vitals and performance metrics
 */

import React from 'react';
import { onCLS, onFID, onFCP, onLCP, onTTFB, Metric } from 'web-vitals';

interface PerformanceMetrics {
  cls: number | null;
  fid: number | null;
  fcp: number | null;
  lcp: number | null;
  ttfb: number | null;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    cls: null,
    fid: null,
    fcp: null,
    lcp: null,
    ttfb: null,
  };

  constructor() {
    this.initializeWebVitals();
    this.trackPageLoad();
  }

  /**
   * Initialize Web Vitals tracking
   */
  private initializeWebVitals(): void {
    onCLS((metric: Metric) => {
      this.metrics.cls = metric.value;
      this.reportMetric('CLS', metric);
    });

    onFID((metric: Metric) => {
      this.metrics.fid = metric.value;
      this.reportMetric('FID', metric);
    });

    onFCP((metric: Metric) => {
      this.metrics.fcp = metric.value;
      this.reportMetric('FCP', metric);
    });

    onLCP((metric: Metric) => {
      this.metrics.lcp = metric.value;
      this.reportMetric('LCP', metric);
    });

    onTTFB((metric: Metric) => {
      this.metrics.ttfb = metric.value;
      this.reportMetric('TTFB', metric);
    });
  }

  /**
   * Track page load time
   */
  private trackPageLoad(): void {
    if (typeof window !== 'undefined' && window.performance) {
      window.addEventListener('load', () => {
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        if (navigation) {
          const loadTime = navigation.loadEventEnd - navigation.fetchStart;
          const rating = loadTime < 3000 ? 'good' : loadTime < 5000 ? 'needs-improvement' : 'poor';
          console.log(`[Performance] PageLoad:`, {
            value: loadTime.toFixed(2),
            rating,
            id: 'page-load',
          });
          
          // Send to analytics if needed
          if (process.env.REACT_APP_ANALYTICS_ENABLED === 'true') {
            this.sendCustomMetric('PageLoad', loadTime, rating);
          }
        }
      });
    }
  }

  /**
   * Report metric to console and analytics
   */
  private reportMetric(name: string, metric: Metric): void {
    console.log(`[Performance] ${name}:`, {
      value: metric.value.toFixed(2),
      rating: metric.rating,
      id: metric.id,
    });

    // Send to analytics endpoint if needed
    if (process.env.REACT_APP_ANALYTICS_ENABLED === 'true') {
      this.sendToAnalytics(name, metric);
    }
  }

  /**
   * Send metrics to analytics endpoint
   */
  private sendToAnalytics(name: string, metric: Metric): void {
    try {
      const analyticsUrl = process.env.REACT_APP_ANALYTICS_URL || '/api/analytics/performance';
      fetch(analyticsUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          value: metric.value,
          rating: metric.rating,
          id: metric.id,
          timestamp: Date.now(),
        }),
        keepalive: true, // Send even if page is unloading
      }).catch((error) => {
        console.error('Failed to send analytics:', error);
      });
    } catch (error) {
      console.error('Analytics error:', error);
    }
  }

  /**
   * Send custom metrics to analytics endpoint
   */
  private sendCustomMetric(name: string, value: number, rating: 'good' | 'needs-improvement' | 'poor'): void {
    try {
      const analyticsUrl = process.env.REACT_APP_ANALYTICS_URL || '/api/analytics/performance';
      fetch(analyticsUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          value,
          rating,
          id: name.toLowerCase().replace(/\s+/g, '-'),
          timestamp: Date.now(),
        }),
        keepalive: true, // Send even if page is unloading
      }).catch((error) => {
        console.error('Failed to send analytics:', error);
      });
    } catch (error) {
      console.error('Analytics error:', error);
    }
  }

  /**
   * Get current metrics
   */
  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Measure function execution time
   */
  measureFunction<T>(name: string, fn: () => T): T {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    const duration = end - start;
    
    console.log(`[Performance] ${name} took ${duration.toFixed(2)}ms`);
    
    return result;
  }

  /**
   * Measure async function execution time
   */
  async measureAsyncFunction<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now();
    const result = await fn();
    const end = performance.now();
    const duration = end - start;
    
    console.log(`[Performance] ${name} took ${duration.toFixed(2)}ms`);
    
    return result;
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * React hook for measuring component render time
 */
export function usePerformanceMeasure(componentName: string) {
  const renderStartRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    renderStartRef.current = performance.now();
    
    return () => {
      if (renderStartRef.current !== null) {
        const renderTime = performance.now() - renderStartRef.current;
        if (renderTime > 16) { // Log if render takes longer than one frame (16ms)
          console.warn(`[Performance] ${componentName} render took ${renderTime.toFixed(2)}ms`);
        }
      }
    };
  });
}


