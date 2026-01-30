/**
 * Bundle Size Monitoring
 * 
 * Tracks bundle sizes and reports when they exceed thresholds
 */

interface BundleInfo {
  name: string;
  size: number;
  gzippedSize?: number;
}

class BundleAnalyzer {
  private bundles: BundleInfo[] = [];

  /**
   * Track bundle size
   */
  trackBundle(name: string, size: number, gzippedSize?: number): void {
    this.bundles.push({
      name,
      size,
      gzippedSize,
    });

    // Warn if bundle is too large
    const threshold = 500 * 1024; // 500KB
    if (size > threshold) {
      console.warn(
        `[Bundle] ${name} is ${(size / 1024).toFixed(2)}KB (threshold: ${(threshold / 1024).toFixed(2)}KB)`
      );
    }
  }

  /**
   * Get bundle report
   */
  getReport(): {
    totalSize: number;
    totalGzippedSize: number;
    bundles: BundleInfo[];
  } {
    const totalSize = this.bundles.reduce((sum, bundle) => sum + bundle.size, 0);
    const totalGzippedSize = this.bundles.reduce(
      (sum, bundle) => sum + (bundle.gzippedSize || 0),
      0
    );

    return {
      totalSize,
      totalGzippedSize,
      bundles: [...this.bundles],
    };
  }

  /**
   * Log bundle report
   */
  logReport(): void {
    const report = this.getReport();
    console.log('[Bundle Report]', {
      totalSize: `${(report.totalSize / 1024).toFixed(2)}KB`,
      totalGzippedSize: `${(report.totalGzippedSize / 1024).toFixed(2)}KB`,
      bundles: report.bundles.map((b) => ({
        name: b.name,
        size: `${(b.size / 1024).toFixed(2)}KB`,
        gzippedSize: b.gzippedSize ? `${(b.gzippedSize / 1024).toFixed(2)}KB` : 'N/A',
      })),
    });
  }
}

export const bundleAnalyzer = new BundleAnalyzer();

/**
 * Measure bundle size on load
 */
if (typeof window !== 'undefined') {
  window.addEventListener('load', () => {
  // This would typically be done at build time
  // For runtime, we can measure script tags
  const scripts = document.querySelectorAll('script[src]');
  scripts.forEach((script) => {
    const src = (script as HTMLScriptElement).src;
    if (src.includes('/static/js/')) {
      // Try to fetch and measure
      fetch(src, { method: 'HEAD' })
        .then((response) => {
          const contentLength = response.headers.get('content-length');
          if (contentLength) {
            bundleAnalyzer.trackBundle(
              src.split('/').pop() || 'unknown',
              parseInt(contentLength, 10)
            );
          }
        })
        .catch(() => {
          // Ignore errors
        });
    }
  });
});
}


