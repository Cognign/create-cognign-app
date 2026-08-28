const inquirer = require('inquirer');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');
const { getProjectConfig, validateProjectName } = require('./prompts');
const TemplateProcessor = require('./template-processor');
const { generateEnvFile } = require('./env-generator');
const { installDependencies, initializeGit } = require('./setup-utils');

async function createProject(projectName, options) {
  let spinner;

  try {
    // Get project configuration
    const config = await getProjectConfig(projectName, options);
    
    // Validate project name
    validateProjectName(config.projectName);

    const projectPath = path.resolve(process.cwd(), config.projectName);

    // Check if directory already exists
    if (await fs.pathExists(projectPath)) {
      const files = await fs.readdir(projectPath);
      if (files.length > 0) {
        if (options.dryRun) {
          console.log(chalk.yellow(`\nDirectory ${config.projectName} already exists and is not empty.`));
        } else if (options.overwrite) {
          console.log(chalk.yellow(`\nDirectory ${config.projectName} already exists and will be overwritten.`));
        } else if (!config.interactive) {
          throw new Error(`Directory ${config.projectName} already exists and is not empty. Use --overwrite to continue.`);
        } else {
          const { overwrite } = await inquirer.prompt([{
            type: 'confirm',
            name: 'overwrite',
            message: `Directory ${config.projectName} already exists and is not empty. Continue?`,
            default: false
          }]);

          if (!overwrite) {
            console.log(chalk.red('Aborted.'));
            process.exit(1);
          }
        }
      }
    }

    if (options.dryRun) {
      console.log(chalk.blue(`\n[DRY RUN] Would create project ${config.projectName} at ${projectPath}`));
      console.log(chalk.blue('Configuration:'));
      console.log(JSON.stringify(config, null, 2));
      return;
    }

    console.log(chalk.blue(`\n🚀 Creating ${config.projectName}...\n`));

    // Create project directory
    spinner = ora('Creating project directory...').start();
    await fs.ensureDir(projectPath);
    spinner.succeed('Project directory created');

    // Copy template files
    spinner = ora('Copying template files...').start();
    await copyTemplate(config, projectPath);
    spinner.succeed('Template files copied');

    // Generate environment file
    spinner = ora('Generating environment configuration...').start();
    await generateEnvFile(config, projectPath);
    spinner.succeed('Environment configuration generated');

    // Initialize git repository
    if (!config.skipGit) {
      spinner = ora('Initializing git repository...').start();
      await initializeGit(projectPath);
      spinner.succeed('Git repository initialized');
    }

    // Install dependencies
    if (!config.skipInstall) {
      spinner = ora(`Installing dependencies with ${config.packageManager}...`).start();
      await installDependencies(config.packageManager, projectPath);
      spinner.succeed('Dependencies installed');
    }

    // Show success message and next steps
    showSuccessMessage(config);

  } catch (error) {
    if (spinner) {
      spinner.fail('Failed to create project');
    }
    throw error;
  }
}

async function copyTemplate(config, projectPath) {
  const templatePath = path.join(__dirname, '..', 'templates', config.template);
  const processor = new TemplateProcessor(config, templatePath);

  // Check if template exists
  if (!(await fs.pathExists(templatePath))) {
    throw new Error(`Template "${config.template}" not found`);
  }

  await copyDirectory(templatePath, projectPath, processor);
}

async function copyDirectory(sourcePath, targetPath, processor) {
  const items = await fs.readdir(sourcePath);

  for (const item of items) {
    const sourceItemPath = path.join(sourcePath, item);
    const targetItemPath = path.join(targetPath, processor.transformPath(item));
    const stat = await fs.stat(sourceItemPath);

    if (stat.isDirectory()) {
      // Recursively copy directories
      if (processor.shouldIncludeFile(sourceItemPath)) {
        await fs.ensureDir(targetItemPath);
        await copyDirectory(sourceItemPath, targetItemPath, processor);
      }
    } else {
      // Process and copy files
      if (processor.shouldIncludeFile(sourceItemPath)) {
        await fs.ensureDir(path.dirname(targetItemPath));
        await processor.processFile(sourceItemPath, targetItemPath);
      }
    }
  }
}

function showSuccessMessage(config) {
  const { projectName, packageManager, skipInstall, skipGit } = config;

  console.log(chalk.green.bold('\n🎉 Success! Your project has been created.\n'));

  console.log(chalk.blue('📁 Project Details:'));
  console.log(`   Name: ${chalk.white(projectName)}`);
  console.log(`   Template: ${chalk.white(config.template)}`);
  console.log(`   Package Manager: ${chalk.white(packageManager)}`);
  console.log(`   Authentication: ${chalk.white(config.includeAuth ? 'Yes (Clerk)' : 'No')}`);
  console.log(`   Database: ${chalk.white(config.includeDatabase ? `Yes (${config.database})` : 'No')}`);

  console.log(chalk.blue('\n📋 Next Steps:'));
  console.log(`   1. ${chalk.white(`cd ${projectName}`)}`);
  
  if (config.includeAuth || config.includeDatabase) {
    console.log(`   2. ${chalk.white('Copy .env.example to .env.local and fill in your values')}`);
  }

  if (skipInstall) {
    const installCmd = packageManager === 'npm' ? 'npm install' :
                     packageManager === 'yarn' ? 'yarn' :
                     packageManager === 'bun' ? 'bun install' : 'pnpm install';
    console.log(`   ${skipInstall ? '3' : '2'}. ${chalk.white(installCmd)}`);
  }

  const runCmd = packageManager === 'npm' ? 'npm run dev' :
                packageManager === 'yarn' ? 'yarn dev' :
                packageManager === 'bun' ? 'bun run dev' : 'pnpm dev';
  console.log(`   ${skipInstall ? '4' : '3'}. ${chalk.white(runCmd)}`);
  console.log(`   ${skipInstall ? '5' : '4'}. ${chalk.white('Visit http://localhost:3000')}`);

  if (config.includeAuth) {
    console.log(chalk.yellow('\n🔐 Authentication Setup:'));
    console.log('   • Sign up for Clerk at https://clerk.com');
    console.log('   • Create a new application');
    console.log('   • Copy your keys to .env.local');
  }

  if (config.includeDatabase) {
    const pmRun = packageManager === 'npm' ? 'npm run' :
      packageManager === 'bun' ? 'bun run' : packageManager;
    console.log(chalk.yellow('\n🗄️  Database Setup:'));
    console.log('   • Set up your database connection in .env.local');
    console.log(`   • Run: ${chalk.white(`${pmRun} db:push`)}`);
    console.log(`   • Optional: ${chalk.white(`${pmRun} db:studio`)}`);
  }

  console.log(chalk.blue('\n📚 Documentation:'));
  console.log('   • Next.js: https://nextjs.org/docs');
  console.log('   • TypeScript: https://www.typescriptlang.org/docs');
  console.log('   • Tailwind CSS: https://tailwindcss.com/docs');
  if (config.includeAuth) {
    console.log('   • Clerk: https://clerk.com/docs');
  }
  if (config.includeDatabase) {
    console.log('   • Drizzle ORM: https://orm.drizzle.team');
  }

  console.log(chalk.green('\n✨ Happy coding!\n'));
}

module.exports = createProject;
