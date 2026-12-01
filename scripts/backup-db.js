const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function backup() {
  console.log('[BACKUP] Starting database export before development seed reset...');
  const targetHost = process.env.DATABASE_URL
    ? process.env.DATABASE_URL.replace(/:[^:@]+@/, ':***@').split('@')[1]
    : 'Unknown target';
  console.log(`[BACKUP] Target Host: ${targetHost}`);

  const backupData = {
    timestamp: new Date().toISOString(),
    targetHost,
    data: {},
  };

  const models = [
    'user',
    'department',
    'state',
    'district',
    'city',
    'village',
    'area',
    'feeder',
    'feederArea',
    'outage',
    'outageAffectedArea',
    'outageUpdate',
    'employeeAreaAssignment',
    'userAreaSubscription',
    'notification',
    'auditLog',
  ];

  for (const model of models) {
    try {
      if (prisma[model]) {
        const rows = await prisma[model].findMany();
        backupData.data[model] = rows;
        console.log(`[BACKUP] Exported ${model}: ${rows.length} records`);
      }
    } catch (err) {
      console.warn(`[BACKUP] Warning exporting ${model}: ${err.message}`);
    }
  }

  const backupFile = path.join(__dirname, '../backups/backup-pre-banaskantha-seed.json');
  fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));
  console.log(`[BACKUP] Successfully written to ${backupFile}`);
  console.log(`[BACKUP] File size: ${fs.statSync(backupFile).size} bytes`);
}

backup()
  .catch((e) => {
    console.error('[BACKUP] Failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

