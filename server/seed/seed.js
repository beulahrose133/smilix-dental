import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

const runSeed = async () => {
  try {
    await connectDB();
    const result = await seedDatabase({ reset: true });
    console.log('Database seeded successfully:', result);
    console.log('-------------------------------------------');
    console.log('Admin Login: admin@smilix.com / Admin@123');
    console.log('-------------------------------------------');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await disconnectDB();
    process.exit(1);
  }
};

runSeed();
