import { AppDataSource } from '../config/database';
import { User, UserType } from '../models/User';
import { hashPassword } from '../utils/password';
import { seedRootFolders } from './002_RootFolders';
import { seedWorkflowRoles } from './004_WorkflowRoles';
import { seedDefaultPermissions } from './005_DefaultPermissions';

/**
 * Seed initial admin user
 */
export const seedAdminUser = async (): Promise<void> => {
  const userRepository = AppDataSource.getRepository(User);

  try {
    // Check if admin user already exists
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@example.com' },
    });

    if (existingAdmin) {
      console.info('[Seed] Admin user already exists, skipping...');
      return;
    }

    // Create admin user
    const adminUser = new User();
    adminUser.email = 'admin@example.com';
    adminUser.passwordHash = await hashPassword('Admin123');
    adminUser.userType = UserType.ADMIN;
    adminUser.isActive = true;

    await userRepository.save(adminUser);

    console.info('[Seed] Admin user created successfully');
    console.info('[Seed] Email: admin@example.com');
    console.info('[Seed] Password: Admin123');
  } catch (error) {
    console.error('[Seed] Error creating admin user:', error);
    throw error;
  }
};

/**
 * Seed API user for programmatic access
 */
export const seedAPIUser = async (): Promise<void> => {
  const userRepository = AppDataSource.getRepository(User);

  try {
    // Check if API user already exists
    const existingAPIUser = await userRepository.findOne({
      where: { email: 'api@example.com' },
    });

    if (existingAPIUser) {
      console.info('[Seed] API user already exists, skipping...');
      return;
    }

    // Create API user
    const apiUser = new User();
    apiUser.email = 'api@example.com';
    apiUser.passwordHash = await hashPassword('APISecret123');
    apiUser.userType = UserType.INTERNAL;
    apiUser.isActive = true;

    await userRepository.save(apiUser);

    console.info('[Seed] API user created successfully');
    console.info('[Seed] Email: api@example.com');
    console.info('[Seed] Password: APISecret123');
    console.info('[Seed] Use this account for programmatic API access');
  } catch (error) {
    console.error('[Seed] Error creating API user:', error);
    throw error;
  }
};

/**
 * Run all seeds
 */
export const runSeeds = async (): Promise<void> => {
  console.info('[Seed] Starting database seed...');

  try {
    await seedAdminUser();
    await seedAPIUser();
    await seedRootFolders();
    await seedWorkflowRoles();
    await seedDefaultPermissions();

    console.info('[Seed] Database seed completed successfully');
  } catch (error) {
    console.error('[Seed] Database seed failed:', error);
    throw error;
  }
};

// Execute seeds if this script is run directly
if (require.main === module) {
  AppDataSource.initialize()
    .then(async () => {
      console.log('[Seed] Database connection initialized');
      await runSeeds();
      await AppDataSource.destroy();
      console.log('[Seed] Database connection closed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('[Seed] Failed to initialize database:', error);
      process.exit(1);
    });
}
