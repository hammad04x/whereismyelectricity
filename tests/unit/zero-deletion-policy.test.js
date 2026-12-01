import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

describe('Zero Physical Deletion Compliance Check', () => {
  it('no application service, repository or route uses prisma.delete or prisma.deleteMany', () => {
    const srcDir = path.join(process.cwd(), 'src');
    const allFiles = getAllFiles(srcDir);

    expect(allFiles.length).toBeGreaterThan(0);

    for (const filePath of allFiles) {
      const content = fs.readFileSync(filePath, 'utf8');

      // Prohibit physical delete calls on Prisma client
      const hasPhysicalDelete =
        /\.(delete|deleteMany)\s*\(/.test(content);

      expect(
        hasPhysicalDelete,
        `File ${filePath} contains prohibited physical deletion method (.delete / .deleteMany)`
      ).toBe(false);

      // Prohibit raw SQL delete or truncate statements
      const hasRawDeleteOrTruncate =
        /\b(DELETE\s+FROM|TRUNCATE\s+TABLE)\b/i.test(content) ||
        /\$executeRaw(Unsafe)?\s*\(\s*`[^`]*\b(DELETE|TRUNCATE)\b/i.test(content);

      expect(
        hasRawDeleteOrTruncate,
        `File ${filePath} contains prohibited raw SQL DELETE or TRUNCATE command`
      ).toBe(false);
    }
  });
});
