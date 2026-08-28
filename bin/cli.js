#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const packageJson = require('../package.json');
const createProject = require('../lib/create-project');
const { getAvailableTemplates, getTemplateDescription } = require('../lib/templates');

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
  .option('--package-manager <pm>', 'package manager to use (npm, yarn, pnpm, bun)', 'npm')
  .option('--include-auth', 'include authentication with Clerk')
  .option('--include-database', 'include database setup with Drizzle ORM')
  .option('--include-examples', 'include example components and pages')
  .option('--no-interactive', 'disable interactive prompts')
  .option('--overwrite', 'overwrite target directory if it exists and is not empty')
  .option('--dry-run', 'simulate project creation without writing to disk')
  .action(async (projectName, options, command) => {
    try {
      const optionSources = {
        template: command.getOptionValueSource('template'),
        packageManager: command.getOptionValueSource('packageManager'),
        includeAuth: command.getOptionValueSource('includeAuth'),
        includeDatabase: command.getOptionValueSource('includeDatabase'),
        includeExamples: command.getOptionValueSource('includeExamples'),
      };
      await createProject(projectName, { ...options, optionSources });
    } catch (error) {
      console.error(chalk.red('Error creating project:'), error.message);
      process.exit(1);
    }
  });

program
  .command('list-templates')
  .description('list available templates')
  .action(async () => {
    const templates = await getAvailableTemplates();
    console.log(chalk.green('Available templates:'));
    templates.forEach((template) => {
      const description = getTemplateDescription(template);
      const suffix = description ? ` - ${description}` : '';
      console.log(`  • ${template}${suffix}`);
    });
  });

program.parse();
