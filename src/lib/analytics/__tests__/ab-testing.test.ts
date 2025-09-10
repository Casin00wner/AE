import { describe, it, expect, beforeEach } from 'vitest';
import { ABTestingFramework } from '../ab-testing';
import { ABTestConfig } from '../types';

describe('ABTestingFramework', () => {
  let abTesting: ABTestingFramework;

  beforeEach(() => {
    abTesting = new ABTestingFramework();
  });

  describe('createTest', () => {
    it('should create a test successfully', async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Test Personality Effectiveness',
        description: 'Compare Standard vs Jonny Sales',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'standard',
            name: 'Standard Agent',
            personality: 'standard',
            config: {},
            trafficPercentage: 50
          },
          {
            id: 'jonny',
            name: 'Jonny Sales',
            personality: 'jonny_sales',
            config: {},
            trafficPercentage: 50
          }
        ],
        metrics: ['satisfaction', 'task_completion'],
        hypothesis: 'Jonny Sales will increase satisfaction',
        successCriteria: '>10% improvement in satisfaction'
      };

      const testId = await abTesting.createTest(config);
      expect(testId).toBeDefined();
      expect(typeof testId).toBe('string');
    });

    it('should validate traffic percentages sum to 100', async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Invalid Test',
        description: 'Test with invalid traffic',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'variant1',
            name: 'Variant 1',
            personality: 'standard',
            config: {},
            trafficPercentage: 60
          },
          {
            id: 'variant2',
            name: 'Variant 2',
            personality: 'jonny_sales',
            config: {},
            trafficPercentage: 60 // Total = 120%
          }
        ],
        metrics: ['satisfaction'],
        hypothesis: 'Test hypothesis',
        successCriteria: 'Test criteria'
      };

      await expect(abTesting.createTest(config)).rejects.toThrow(
        'Variant traffic percentages must sum to 100'
      );
    });

    it('should validate unique variant IDs', async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Invalid Test',
        description: 'Test with duplicate variant IDs',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'duplicate',
            name: 'Variant 1',
            personality: 'standard',
            config: {},
            trafficPercentage: 50
          },
          {
            id: 'duplicate', // Duplicate ID
            name: 'Variant 2',
            personality: 'jonny_sales',
            config: {},
            trafficPercentage: 50
          }
        ],
        metrics: ['satisfaction'],
        hypothesis: 'Test hypothesis',
        successCriteria: 'Test criteria'
      };

      await expect(abTesting.createTest(config)).rejects.toThrow(
        'Variant IDs must be unique'
      );
    });

    it('should require at least 2 variants', async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Invalid Test',
        description: 'Test with only one variant',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'only-variant',
            name: 'Only Variant',
            personality: 'standard',
            config: {},
            trafficPercentage: 100
          }
        ],
        metrics: ['satisfaction'],
        hypothesis: 'Test hypothesis',
        successCriteria: 'Test criteria'
      };

      await expect(abTesting.createTest(config)).rejects.toThrow(
        'Test must have at least 2 variants'
      );
    });
  });

  describe('test lifecycle', () => {
    let testId: string;

    beforeEach(async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Lifecycle Test',
        description: 'Test lifecycle management',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'standard',
            name: 'Standard',
            personality: 'standard',
            config: {},
            trafficPercentage: 50
          },
          {
            id: 'jonny',
            name: 'Jonny',
            personality: 'jonny_sales',
            config: {},
            trafficPercentage: 50
          }
        ],
        metrics: ['satisfaction'],
        hypothesis: 'Test hypothesis',
        successCriteria: 'Test criteria'
      };

      testId = await abTesting.createTest(config);
    });

    it('should start a test', async () => {
      await abTesting.startTest(testId);
      
      const activeTests = await abTesting.getActiveTests();
      expect(activeTests).toHaveLength(1);
      expect(activeTests[0].id).toBe(testId);
      expect(activeTests[0].status).toBe('active');
    });

    it('should pause a test', async () => {
      await abTesting.startTest(testId);
      await abTesting.pauseTest(testId);
      
      const activeTests = await abTesting.getActiveTests();
      expect(activeTests).toHaveLength(0);
    });

    it('should end a test', async () => {
      await abTesting.startTest(testId);
      await abTesting.endTest(testId);
      
      const allTests = await abTesting.getAllTests();
      const test = allTests.find(t => t.id === testId);
      expect(test?.status).toBe('completed');
      expect(test?.endDate).toBeDefined();
    });

    it('should not start a non-draft test', async () => {
      await abTesting.startTest(testId);
      
      await expect(abTesting.startTest(testId)).rejects.toThrow(
        `Test ${testId} is not in draft status`
      );
    });
  });

  describe('user assignment', () => {
    let testId: string;

    beforeEach(async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Assignment Test',
        description: 'Test user assignment',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'standard',
            name: 'Standard',
            personality: 'standard',
            config: {},
            trafficPercentage: 50
          },
          {
            id: 'jonny',
            name: 'Jonny',
            personality: 'jonny_sales',
            config: {},
            trafficPercentage: 50
          }
        ],
        metrics: ['satisfaction'],
        hypothesis: 'Test hypothesis',
        successCriteria: 'Test criteria'
      };

      testId = await abTesting.createTest(config);
      await abTesting.startTest(testId);
    });

    it('should assign user to variant', async () => {
      const variantId = await abTesting.assignUserToVariant('user1', testId);
      expect(['standard', 'jonny']).toContain(variantId);
    });

    it('should return consistent assignment for same user', async () => {
      const variant1 = await abTesting.assignUserToVariant('user1', testId);
      const variant2 = await abTesting.assignUserToVariant('user1', testId);
      expect(variant1).toBe(variant2);
    });

    it('should get user variant', async () => {
      const assignedVariant = await abTesting.assignUserToVariant('user1', testId);
      const retrievedVariant = await abTesting.getUserVariant('user1', testId);
      expect(retrievedVariant).toBe(assignedVariant);
    });

    it('should return null for unassigned user', async () => {
      const variant = await abTesting.getUserVariant('unassigned-user', testId);
      expect(variant).toBeNull();
    });

    it('should get personality for user', async () => {
      await abTesting.assignUserToVariant('user1', testId);
      const personality = await abTesting.getPersonalityForUser('user1');
      expect(['standard', 'jonny_sales']).toContain(personality);
    });

    it('should return default personality for unassigned user', async () => {
      const personality = await abTesting.getPersonalityForUser('unassigned-user');
      expect(personality).toBe('standard');
    });
  });

  describe('predefined tests', () => {
    it('should create personality effectiveness test', async () => {
      const testId = await abTesting.createPersonalityEffectivenessTest();
      expect(testId).toBeDefined();
      
      const allTests = await abTesting.getAllTests();
      const test = allTests.find(t => t.id === testId);
      expect(test?.name).toBe('Personality Effectiveness Test');
      expect(test?.variants).toHaveLength(2);
    });

    it('should create response style test', async () => {
      const testId = await abTesting.createResponseStyleTest();
      expect(testId).toBeDefined();
      
      const allTests = await abTesting.getAllTests();
      const test = allTests.find(t => t.id === testId);
      expect(test?.name).toBe('Response Style Optimization');
      expect(test?.variants).toHaveLength(3);
    });
  });

  describe('test results', () => {
    let testId: string;

    beforeEach(async () => {
      const config: Omit<ABTestConfig, 'id'> = {
        name: 'Results Test',
        description: 'Test results calculation',
        startDate: new Date(),
        status: 'draft',
        variants: [
          {
            id: 'standard',
            name: 'Standard',
            personality: 'standard',
            config: {},
            trafficPercentage: 50
          },
          {
            id: 'jonny',
            name: 'Jonny',
            personality: 'jonny_sales',
            config: {},
            trafficPercentage: 50
          }
        ],
        metrics: ['satisfaction', 'task_completion'],
        hypothesis: 'Test hypothesis',
        successCriteria: 'Test criteria'
      };

      testId = await abTesting.createTest(config);
      await abTesting.startTest(testId);
    });

    it('should get test results', async () => {
      const results = await abTesting.getTestResults(testId);
      expect(results).toHaveLength(2);
      
      results.forEach(result => {
        expect(result.testId).toBe(testId);
        expect(['standard', 'jonny']).toContain(result.variant);
        expect(result.metrics).toBeDefined();
        expect(result.metrics.satisfaction).toBeGreaterThanOrEqual(0);
        expect(result.metrics.taskCompletion).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBe(0.95);
      });
    });

    it('should throw error for non-existent test', async () => {
      await expect(abTesting.getTestResults('non-existent')).rejects.toThrow(
        'Test non-existent not found'
      );
    });
  });
});