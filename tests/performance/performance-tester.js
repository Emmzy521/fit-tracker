const { chromium } = require('playwright');
const lighthouse = require('lighthouse');
const { URL } = require('url');

class PerformanceTester {
  constructor(options = {}) {
    this.options = {
      url: options.url || 'http://localhost:3000',
      outputDir: options.outputDir || 'reports/performance',
      thresholds: options.thresholds || {
        performance: 90,
        accessibility: 90,
        bestPractices: 90,
        seo: 90,
        firstContentfulPaint: 2000,
        largestContentfulPaint: 4000,
        firstInputDelay: 100,
        cumulativeLayoutShift: 0.1,
      },
    };
  }

  async runLighthouseAudit(pageUrl, options = {}) {
    const chrome = await chromium.launch();
    const port = chrome.wsEndpoint().split(':').pop();
    
    const lighthouseOptions = {
      port: parseInt(port),
      output: 'json',
      logLevel: 'info',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      ...options,
    };

    const result = await lighthouse(pageUrl, lighthouseOptions);
    await chrome.close();
    
    return result;
  }

  async runCoreWebVitals(page) {
    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const metrics = {};
          
          entries.forEach((entry) => {
            if (entry.entryType === 'paint') {
              metrics[entry.name] = entry.startTime;
            } else if (entry.entryType === 'largest-contentful-paint') {
              metrics.largestContentfulPaint = entry.startTime;
            } else if (entry.entryType === 'first-input') {
              metrics.firstInputDelay = entry.processingStart - entry.startTime;
            } else if (entry.entryType === 'layout-shift') {
              if (!metrics.cumulativeLayoutShift) {
                metrics.cumulativeLayoutShift = 0;
              }
              if (!entry.hadRecentInput) {
                metrics.cumulativeLayoutShift += entry.value;
              }
            }
          });
          
          resolve(metrics);
        });
        
        observer.observe({ entryTypes: ['paint', 'largest-contentful-paint', 'first-input', 'layout-shift'] });
        
        // Fallback timeout
        setTimeout(() => resolve({}), 5000);
      });
    });

    return metrics;
  }

  async testPageLoadPerformance(pageUrl) {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    // Enable performance monitoring
    await page.coverage.startJSCoverage();
    await page.coverage.startCSSCoverage();
    
    const startTime = Date.now();
    await page.goto(pageUrl, { waitUntil: 'networkidle' });
    const loadTime = Date.now() - startTime;
    
    // Get Core Web Vitals
    const webVitals = await this.runCoreWebVitals(page);
    
    // Get resource timing
    const resourceTiming = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      return {
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
        loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
        domInteractive: navigation.domInteractive - navigation.navigationStart,
        firstByte: navigation.responseStart - navigation.navigationStart,
      };
    });
    
    // Get coverage data
    const jsCoverage = await page.coverage.stopJSCoverage();
    const cssCoverage = await page.coverage.stopCSSCoverage();
    
    await browser.close();
    
    return {
      loadTime,
      webVitals,
      resourceTiming,
      coverage: {
        js: this.calculateCoverage(jsCoverage),
        css: this.calculateCoverage(cssCoverage),
      },
    };
  }

  calculateCoverage(coverage) {
    let totalBytes = 0;
    let usedBytes = 0;
    
    coverage.forEach((entry) => {
      totalBytes += entry.text.length;
      usedBytes += entry.text.length * entry.ranges.reduce((acc, range) => acc + range.end - range.start, 0) / entry.text.length;
    });
    
    return {
      totalBytes,
      usedBytes,
      percentage: (usedBytes / totalBytes) * 100,
    };
  }

  async runFullAudit() {
    const results = {
      timestamp: new Date().toISOString(),
      url: this.options.url,
      lighthouse: {},
      performance: {},
      pages: [],
    };

    // Test main pages
    const pages = [
      { name: 'Home', url: '/' },
      { name: 'Login', url: '/login' },
      { name: 'Register', url: '/register' },
      { name: 'Dashboard', url: '/' },
      { name: 'Workouts', url: '/workouts' },
      { name: 'Profile', url: '/profile' },
    ];

    for (const page of pages) {
      const pageUrl = new URL(page.url, this.options.url).href;
      
      console.log(`Testing ${page.name} (${pageUrl})...`);
      
      // Run Lighthouse audit
      const lighthouseResult = await this.runLighthouseAudit(pageUrl);
      
      // Run performance test
      const performanceResult = await this.testPageLoadPerformance(pageUrl);
      
      results.pages.push({
        name: page.name,
        url: pageUrl,
        lighthouse: {
          performance: lighthouseResult.lhr.categories.performance.score * 100,
          accessibility: lighthouseResult.lhr.categories.accessibility.score * 100,
          bestPractices: lighthouseResult.lhr.categories['best-practices'].score * 100,
          seo: lighthouseResult.lhr.categories.seo.score * 100,
          metrics: lighthouseResult.lhr.audits,
        },
        performance: performanceResult,
      });
    }

    // Calculate averages
    results.lighthouse = this.calculateAverages(results.pages.map(p => p.lighthouse));
    results.performance = this.calculateAverages(results.pages.map(p => p.performance));

    return results;
  }

  calculateAverages(data) {
    const averages = {};
    const keys = Object.keys(data[0] || {});
    
    keys.forEach(key => {
      if (typeof data[0][key] === 'number') {
        averages[key] = data.reduce((sum, item) => sum + item[key], 0) / data.length;
      }
    });
    
    return averages;
  }

  async checkThresholds(results) {
    const failures = [];
    
    // Check Lighthouse scores
    Object.keys(this.options.thresholds).forEach(key => {
      if (key in results.lighthouse) {
        const actual = results.lighthouse[key];
        const expected = this.options.thresholds[key];
        
        if (actual < expected) {
          failures.push(`${key}: ${actual} < ${expected}`);
        }
      }
    });
    
    // Check performance metrics
    if (results.performance.loadTime > this.options.thresholds.firstContentfulPaint) {
      failures.push(`Load time: ${results.performance.loadTime}ms > ${this.options.thresholds.firstContentfulPaint}ms`);
    }
    
    return {
      passed: failures.length === 0,
      failures,
    };
  }

  async generateReport(results) {
    const fs = require('fs').promises;
    const path = require('path');
    
    // Ensure output directory exists
    await fs.mkdir(this.options.outputDir, { recursive: true });
    
    // Generate JSON report
    const jsonReport = JSON.stringify(results, null, 2);
    await fs.writeFile(path.join(this.options.outputDir, 'performance-report.json'), jsonReport);
    
    // Generate HTML report
    const htmlReport = this.generateHTMLReport(results);
    await fs.writeFile(path.join(this.options.outputDir, 'performance-report.html'), htmlReport);
    
    console.log(`Performance report generated: ${this.options.outputDir}`);
  }

  generateHTMLReport(results) {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Performance Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .metric { margin: 10px 0; padding: 10px; border: 1px solid #ddd; }
        .pass { background-color: #d4edda; }
        .fail { background-color: #f8d7da; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <h1>Performance Test Report</h1>
    <p>Generated: ${results.timestamp}</p>
    <p>URL: ${results.url}</p>
    
    <h2>Summary</h2>
    <div class="metric">
        <h3>Lighthouse Scores</h3>
        <p>Performance: ${results.lighthouse.performance?.toFixed(1) || 'N/A'}</p>
        <p>Accessibility: ${results.lighthouse.accessibility?.toFixed(1) || 'N/A'}</p>
        <p>Best Practices: ${results.lighthouse.bestPractices?.toFixed(1) || 'N/A'}</p>
        <p>SEO: ${results.lighthouse.seo?.toFixed(1) || 'N/A'}</p>
    </div>
    
    <h2>Page Details</h2>
    <table>
        <tr>
            <th>Page</th>
            <th>Performance</th>
            <th>Accessibility</th>
            <th>Best Practices</th>
            <th>SEO</th>
            <th>Load Time</th>
        </tr>
        ${results.pages.map(page => `
            <tr>
                <td>${page.name}</td>
                <td>${page.lighthouse.performance?.toFixed(1) || 'N/A'}</td>
                <td>${page.lighthouse.accessibility?.toFixed(1) || 'N/A'}</td>
                <td>${page.lighthouse.bestPractices?.toFixed(1) || 'N/A'}</td>
                <td>${page.lighthouse.seo?.toFixed(1) || 'N/A'}</td>
                <td>${page.performance.loadTime}ms</td>
            </tr>
        `).join('')}
    </table>
</body>
</html>
    `;
  }
}

module.exports = PerformanceTester;
