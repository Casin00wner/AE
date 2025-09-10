// Database seeding script for glossary terms

import { PrismaClient } from '@prisma/client';
import { GlossaryService } from './service';
import { sampleGlossaryTerms } from './sample-data';

export async function seedGlossary(prisma: PrismaClient, userId: string) {
  const glossaryService = new GlossaryService(prisma);
  
  console.log('Seeding glossary with sample terms...');
  
  try {
    const result = await glossaryService.bulkImport(sampleGlossaryTerms, userId);
    
    console.log(`✅ Successfully imported ${result.successful} terms`);
    
    if (result.failed > 0) {
      console.log(`⚠️  Failed to import ${result.failed} terms:`);
      result.errors.forEach(error => {
        console.log(`   - ${error.term}: ${error.error}`);
      });
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error seeding glossary:', error);
    throw error;
  }
}

// Standalone script execution
if (require.main === module) {
  const prisma = new PrismaClient();
  
  async function main() {
    // You would need to provide a valid user ID here
    // In a real scenario, this might be an admin user
    const adminUserId = process.env.ADMIN_USER_ID || 'admin-user-id';
    
    await seedGlossary(prisma, adminUserId);
  }
  
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}