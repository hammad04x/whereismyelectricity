import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Prisma Schema Compliance Check', () => {
  it('every model must have UUID id and all 7 mandatory audit fields', () => {
    const schemaPath = path.join(process.cwd(), 'prisma/schema.prisma');
    const content = fs.readFileSync(schemaPath, 'utf8');

    // Extract models
    const modelBlocks = content.match(/model\s+(\w+)\s+\{([^}]+)\}/g);
    expect(modelBlocks).toBeDefined();
    expect(modelBlocks.length).toBeGreaterThan(0);

    const requiredFields = [
      'id',
      'createdAt',
      'createdBy',
      'updatedAt',
      'updatedBy',
      'is_deleted',
      'deletedAt',
      'deletedBy',
    ];

    for (const block of modelBlocks) {
      const match = block.match(/model\s+(\w+)\s+\{/);
      const modelName = match[1];

      for (const field of requiredFields) {
        const fieldRegex = new RegExp(`\\b${field}\\b`);
        expect(
          fieldRegex.test(block),
          `Model ${modelName} is missing required audit field: ${field}`
        ).toBe(true);
      }

      // Check UUID id
      expect(
        /id\s+String\s+@id\s+@default\(uuid\(\)\)\s+@db\.Uuid/.test(block),
        `Model ${modelName} id is not a UUID primary key`
      ).toBe(true);

      // Check exact is_deleted
      expect(
        /is_deleted\s+Boolean\s+@default\(false\)\s+@map\("is_deleted"\)/.test(block),
        `Model ${modelName} is_deleted field does not match exact mapping`
      ).toBe(true);
    }
  });
});

