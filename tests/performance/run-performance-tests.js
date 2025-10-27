#!/usr/bin/env node

const PerformanceTester = require('./performance-tester');
const { execSync } = require('child_process');
const fs = require('fs').promises;
const path = require('path');

class PerformanceTestRunner {
  constructor() {
    this.tester = new PerformanceTester({
      url: process.env.TEST_URL || 'http://localhost:3000',
      outputDir: 'reports/performance',
      thresholds: {
        performance: 90,
        accessibility: 90,
        bestPractices: 90,
        seo: 90,
        firstContentfulPaint: 2000,
        largestContentfulPaint: 4000,
        firstInputDelay: 100,
        cumulativeLayoutShift: 0.1,
      },
    });
  }

  async runLoadTest() {
    console.log('🚀 Running load test with Artillery...');
    
    try {
      execSync('artillery run tests/performance/load-test.yml --output reports/performance/load-test.json', {
        stdio: 'inherit',
      });
      
      // Generate HTML report
      execSync('artillery report reports/performance/load-test.json --output reports/performance/load-test.html', {
        stdio: 'inherit',
      });
      
      console.log('✅ Load test completed');
    } catch (error) {
      console.error('❌ Load test failed:', error.message);
      throw error;
    }
  }

  async runPerformanceAudit() {
    console.log('🔍 Running performance audit...');
    
    try {
      const results = await this.tester.runFullAudit();
      const thresholdCheck = await this.tester.checkThresholds(results);
      
      await this.tester.generateReport(results);
      
      console.log('📊 Performance audit results:');
      console.log(`Performance: ${results.lighthouse.performance?.toFixed(1) || 'N/A'}`);
      console.log(`Accessibility: ${results.lighthouse.accessibility?.toFixed(1) || 'N/A'}`);
      console.log(`Best Practices: ${results.lighthouse.bestPractices?.toFixed(1) || 'N/A'}`);
      console.log(`SEO: ${results.lighthouse.seo?.toFixed(1) || 'N/A'}`);
      
      if (thresholdCheck.passed) {
        console.log('✅ All performance thresholds passed');
      } else {
        console.log('❌ Performance thresholds failed:');
        thresholdCheck.failures.forEach(failure => console.log(`  - ${failure}`));
        throw new Error('Performance thresholds not met');
      }
      
      return results;
    } catch (error) {
      console.error('❌ Performance audit failed:', error.message);
      throw error;
    }
  }

  async runBundleAnalysis() {
    console.log('📦 Running bundle analysis...');
    
    try {
      // Build the application
      execSync('pnpm build', { stdio: 'inherit' });
      
      // Run bundle analyzer
      execSync('pnpm build --analyze', { stdio: 'inherit' });
      
      console.log('✅ Bundle analysis completed');
    } catch (error) {
      console.error('❌ Bundle analysis failed:', error.message);
      throw error;
    }
  }

  async runMemoryLeakTest() {
    console.log('🧠 Running memory leak test...');
    
    try {
      const puppeteer = require('puppeteer');
      const browser = await puppeteer.launch();
      const page = await browser.newPage();
      
      // Monitor memory usage
      const memoryUsage = [];
      const iterations = 10;
      
      for (let i = 0; i < iterations; i++) {
        await page.goto(process.env.TEST_URL || 'http://localhost:3000');
        await page.waitForTimeout(1000);
        
        const metrics = await page.metrics();
        memoryUsage.push(metrics.JSHeapUsedSize);
        
        console.log(`Iteration ${i + 1}: ${metrics.JSHeapUsedSize} bytes`);
      }
      
      await browser.close();
      
      // Check for memory leaks
      const firstUsage = memoryUsage[0];
      const lastUsage = memoryUsage[memoryUsage.length - 1];
      const growth = lastUsage - firstUsage;
      const growthPercentage = (growth / firstUsage) * 100;
      
      console.log(`Memory growth: ${growth} bytes (${growthPercentage.toFixed(2)}%)`);
      
      if (growthPercentage > 50) {
        throw new Error(`Memory leak detected: ${growthPercentage.toFixed(2)}% growth`);
      }
      
      console.log('✅ Memory leak test passed');
    } catch (error) {
      console.error('❌ Memory leak test failed:', error.message);
      throw error;
    }
  }

  async runAllTests() {
    console.log('🧪 Starting comprehensive performance testing...');
    
    try {
      // Ensure reports directory exists
      await fs.mkdir('reports/performance', { recursive: true });
      
      // Run all performance tests
      await this.runPerformanceAudit();
      await this.runLoadTest();
      await this.runBundleAnalysis();
      await this.runMemoryLeakTest();
      
      console.log('🎉 All performance tests completed successfully!');
      console.log('📁 Reports generated in: reports/performance/');
      
    } catch (error) {
      console.error('❌ Performance testing failed:', error.message);
      process.exit(1);
    }
  }
}

// Run tests if called directly
if (require.main === module) {
  const runner = new PerformanceTestRunner();
  
  const command = process.argv[2];
  
  switch (command) {
    case 'audit':
      runner.runPerformanceAudit();
      break;
    case 'load':
      runner.runLoadTest();
      break;
    case 'bundle':
      runner.runBundleAnalysis();
      break;
    case 'memory':
      runner.runMemoryLeakTest();
      break;
    case 'all':
    default:
      runner.runAllTests();
      break;
  }
}

module.exports = PerformanceTestRunner;
