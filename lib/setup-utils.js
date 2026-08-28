const execa = require('execa');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');

async function installDependencies(packageManager, projectPath) {
  const commands = {
    npm: ['install'],
    yarn: [],
    pnpm: ['install'],
    bun: ['install'],
  };

  const command = commands[packageManager];
  if (!command) {
    throw new Error(`Unsupported package manager: ${packageManager}`);
  }

  try {
    await execa(packageManager, command, {
      cwd: projectPath,
      stdio: 'pipe',
    });
  } catch (error) {
    throw new Error(`Failed to install dependencies: ${error.message}`);
  }
}

async function initializeGit(projectPath) {
  try {
    // Initialize git repository
    await execa('git', ['init'], { cwd: projectPath });
    
    // Create initial commit
    await execa('git', ['add', '.'], { cwd: projectPath });
    await execa('git', ['commit', '-m', 'Initial commit from create-cognign-app'], { 
      cwd: projectPath,
      stdio: 'pipe',
    });
  } catch (error) {
    // Git initialization is not critical, so we'll just warn
    console.warn(chalk.yellow('Warning: Failed to initialize git repository'));
  }
}

async function detectPackageManager() {
  // Check for lock files to detect package manager
  const cwd = process.cwd();
  
  if (await fs.pathExists(path.join(cwd, 'bun.lockb'))) {
    return 'bun';
  }

  if (await fs.pathExists(path.join(cwd, 'pnpm-lock.yaml'))) {
    return 'pnpm';
  }
  
  if (await fs.pathExists(path.join(cwd, 'yarn.lock'))) {
    return 'yarn';
  }
  
  if (await fs.pathExists(path.join(cwd, 'package-lock.json'))) {
    return 'npm';
  }

  // Check if package managers are available
  try {
    await execa('bun', ['--version'], { stdio: 'pipe' });
    return 'bun';
  } catch {}

  try {
    await execa('pnpm', ['--version'], { stdio: 'pipe' });
    return 'pnpm';
  } catch {}

  try {
    await execa('yarn', ['--version'], { stdio: 'pipe' });
    return 'yarn';
  } catch {}

  return 'npm'; // Default fallback
}

async function checkPrerequisites() {
  const prerequisites = [];

  // Check Node.js version
  try {
    const nodeVersion = process.version;
    // Format: v18.17.0
    const major = parseInt(nodeVersion.slice(1).split('.')[0]);
    const minor = parseInt(nodeVersion.slice(1).split('.')[1]);
    
    // Need >= 18.17.0
    const isSupported = major > 18 || (major === 18 && minor >= 17);

    if (!isSupported) {
      prerequisites.push({
        name: 'Node.js',
        required: '>=18.17.0',
        current: nodeVersion,
        status: 'error',
        message: 'Node.js 18.17.0 or higher is required for Next.js 15+',
      });
    } else {
      prerequisites.push({
        name: 'Node.js',
        required: '>=18.17.0',
        current: nodeVersion,
        status: 'ok',
      });
    }
  } catch (error) {
    prerequisites.push({
      name: 'Node.js',
      status: 'error',
      message: 'Node.js is not installed',
    });
  }

  // Check Git
  try {
    const { stdout } = await execa('git', ['--version'], { stdio: 'pipe' });
    prerequisites.push({
      name: 'Git',
      current: stdout.trim(),
      status: 'ok',
    });
  } catch (error) {
    prerequisites.push({
      name: 'Git',
      status: 'warning',
      message: 'Git is not installed (optional, but recommended)',
    });
  }

  return prerequisites;
}

function validateEnvironment() {
  const errors = [];
  const warnings = [];

  // Check Node.js version
  const nodeVersion = process.version;
  const major = parseInt(nodeVersion.slice(1).split('.')[0]);
  const minor = parseInt(nodeVersion.slice(1).split('.')[1]);
  
  const isSupported = major > 18 || (major === 18 && minor >= 17);
  
  if (!isSupported) {
    errors.push(`Node.js ${nodeVersion} is not supported. Please upgrade to Node.js 18.17.0 or higher.`);
  }

  // Check if we're in a git repository (warning only)
  try {
    require('child_process').execSync('git rev-parse --git-dir', { stdio: 'pipe' });
    warnings.push('You are inside a git repository. The new project will be created as a subdirectory.');
  } catch {
    // Not in a git repo, which is fine
  }

  return { errors, warnings };
}

async function runPostInstallTasks(config, projectPath) {
  const tasks = [];
  const pmRun = config.packageManager === 'npm'
    ? 'npm run'
    : config.packageManager === 'bun'
      ? 'bun run'
      : config.packageManager;

  // Database setup tasks
  if (config.includeDatabase) {
    tasks.push({
      name: 'Database setup',
      description: 'Run database migrations',
      command: `${pmRun} db:push`,
      optional: true,
    });
  }

  // Type checking
  tasks.push({
    name: 'Type checking',
    description: 'Verify TypeScript configuration',
    command: `${pmRun} type-check`,
    optional: true,
  });

  return tasks;
}

module.exports = {
  installDependencies,
  initializeGit,
  detectPackageManager,
  checkPrerequisites,
  validateEnvironment,
  runPostInstallTasks,
};
