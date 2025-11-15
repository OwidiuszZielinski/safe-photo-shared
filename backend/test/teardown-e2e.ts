import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export default async () => {
  console.log('Stopping test containers...');
  await execAsync('docker-compose -f test/docker-compose.test.yml down -v');
  console.log('Test environment cleaned up!');
};
