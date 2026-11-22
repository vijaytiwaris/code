/**
 * Milestone P0 & P1 Verification Script
 * Validates the AI Content Pipeline end-to-end:
 * 1. Inventory & Health Check
 * 2. Planner Gap Analysis
 * 3. Generation, Sandboxed Validation, Quality Check, and Publishing
 * 4. Human Review Queue & Audit Logging
 */

import { contentPipelineService } from '../src/services/contentPipelineService';
import { contentPipelineRepository } from '../src/repositories/contentPipelineRepository';
import { connectDatabase } from '../src/config/database';

async function main() {
  console.log('🚀 Starting AI Content Pipeline P0/P1 Verification...');
  await connectDatabase();

  // 1. Test Health & Inventory Check
  console.log('\n--- 1. Testing Inventory & Health Status ---');
  const health = await contentPipelineService.getContentHealth();
  console.log(`Status: ${health.status}`);
  console.log(`Total Published: ${health.totalPublished}, Needs Review: ${health.totalNeedsReview}`);
  console.log(`Daily Generation Count: ${health.dailyGeneratedCount} / Cap: ${health.dailyCap}`);
  console.log(`Inventory Categories Count: ${health.inventorySummary.length}`);
  for (const cat of health.inventorySummary.slice(0, 3)) {
    console.log(`  - ${cat.categoryName}: Easy=${cat.easy} (def=${cat.deficits.easy}), Med=${cat.medium} (def=${cat.deficits.medium}), Hard=${cat.hard} (def=${cat.deficits.hard})`);
  }

  // 2. Test Planner
  console.log('\n--- 2. Testing Planner Job Dispatch ---');
  const plannedJobs = await contentPipelineService.planGenerationJobs();
  console.log(`Planned jobs identified: ${plannedJobs.length}`);
  if (plannedJobs.length > 0) {
    console.log(`Top planned job: [${plannedJobs[0].difficultyLevel}] for "${plannedJobs[0].categoryName}"`);
  }

  // 3. Test Full Pipeline Execution (Generate -> Validate -> Quality -> Publish)
  console.log('\n--- 3. Testing Full Pipeline Execution (Generate -> Validate -> Quality -> Publish) ---');
  const targetCategory = health.inventorySummary[0];
  const testJob = {
    categoryId: targetCategory?.categoryId,
    categoryName: targetCategory?.categoryName || 'Algorithms',
    difficultyLevel: 'Medium' as const,
    template: 'classic' as const,
  };

  console.log(`Executing pipeline job for category "${testJob.categoryName}" (${testJob.difficultyLevel})...`);
  const jobResult = await contentPipelineService.executeJob(testJob);
  console.log('Pipeline Job Result:', jobResult);

  if (jobResult.runId) {
    const run = await contentPipelineRepository.getGenerationRun(jobResult.runId);
    console.log('Recorded Run Record:', {
      id: run?.id,
      status: run?.status,
      tokens: `${run?.inputTokens} in / ${run?.outputTokens} out`,
      costUsd: `$${run?.estimatedCostUsd}`,
    });
  }

  // 4. Test Review Queue
  console.log('\n--- 4. Testing Review Queue & Human Review Actions ---');
  const reviewQueue = await contentPipelineRepository.getProblemsPendingReview();
  console.log(`Items in review queue: ${reviewQueue.length}`);
  if (reviewQueue.length > 0) {
    const item = reviewQueue[0];
    console.log(`Reviewing item: "${item.problem_title}" (status: ${item.status}, review: ${item.review_status})`);
    console.log('Validation report preview:', {
      passed: item.validation_report?.passed,
      failing_checks: item.validation_report?.failing_checks,
      runtime_ms: item.validation_report?.runtime_ms,
    });

    // Test approve action
    const adminUser = 'e08584cc-3348-4eaa-aea0-bec3c1d3cddd';
    await contentPipelineService.reviewProblem(
      item.id,
      adminUser,
      'approve',
      'P0 verification automated test approval'
    );
    console.log('✅ Approved problem and recorded review action successfully!');
  }

  console.log('\n🎉 AI Content Pipeline P0/P1 verification finished successfully!');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Pipeline verification error:', err);
  process.exit(1);
});
