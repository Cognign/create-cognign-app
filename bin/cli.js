#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const packageJson = require('../package.json');
const createProject = require('../lib/create-project');

const program = new Command();

console.log(chalk.blue.bold(`
╔═══════════════════════════════════════╗
║        🚀 Create Modern App           ║
║   Next.js + TypeScript + Tailwind    ║
║     + Clerk + Drizzle + shadcn/ui     ║
╚═══════════════════════════════════════╝
`));

program
  .name('create-cognign-app')
  .description('Create a modern Next.js application with best practices')
  .version(packageJson.version)
  .argument('[project-name]', 'name of the project')
  .option('-t, --template <template>', 'template to use', 'default')
  .option('--skip-install', 'skip dependency installation')
  .option('--skip-git', 'skip git initialization')
  .option('--package-manager <pm>', 'package manager to use (npm, yarn, pnpm)', 'npm')
  .option('--no-interactive', 'disable interactive prompts')
  .action(async (projectName, options) => {
    try {
      await createProject(projectName, options);
    } catch (error) {
      console.error(chalk.red('Error creating project:'), error.message);
      process.exit(1);
    }
  });

program
  .command('list-templates')
  .description('list available templates')
  .action(() => {
    console.log(chalk.green('Available templates:'));
    console.log('  • default - Full-featured Next.js app with all integrations');
    console.log('  • minimal - Basic Next.js + TypeScript + Tailwind');
    console.log('  • api-only - Backend-focused with tRPC (coming soon)');
  });

program.parse();