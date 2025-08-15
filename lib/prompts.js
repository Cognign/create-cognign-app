const inquirer = require('inquirer');
const chalk = require('chalk');
const validateNpmName = require('validate-npm-package-name');

async function getProjectConfig(projectName, options) {
  const config = {
    projectName: projectName,
    template: options.template || 'default',
    packageManager: options.packageManager || 'npm',
    skipInstall: options.skipInstall || false,
    skipGit: options.skipGit || false,
    interactive: options.interactive !== false,
  };

  // If project name not provided, ask for it
  if (!config.projectName) {
    const { name } = await inquirer.prompt([
      {
        type: 'input',
        name: 'name',
        message: 'What is your project name?',
        default: 'my-modern-app',
        validate: (input) => {
          const validation = validateNpmName(input);
          if (!validation.validForNewPackages) {
            return validation.errors?.[0] || validation.warnings?.[0] || 'Invalid package name';
          }
          return true;
        },
      },
    ]);
    config.projectName = name;
  }

  // If interactive mode is disabled, return early
  if (!config.interactive) {
    return config;
  }

  console.log(chalk.blue('\n🔧 Let\'s configure your project:\n'));

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'template',
      message: 'Which template would you like to use?',
      choices: [
        {
          name: 'Default - Full-featured app (Next.js + TypeScript + Tailwind + Clerk + Drizzle)',
          value: 'default',
        },
        {
          name: 'Minimal - Basic setup (Next.js + TypeScript + Tailwind)',
          value: 'minimal',
        },
      ],
      default: config.template,
    },
    {
      type: 'list',
      name: 'packageManager',
      message: 'Which package manager would you like to use?',
      choices: [
        { name: 'npm', value: 'npm' },
        { name: 'yarn', value: 'yarn' },
        { name: 'pnpm', value: 'pnpm' },
      ],
      default: config.packageManager,
    },
    {
      type: 'confirm',
      name: 'includeAuth',
      message: 'Include authentication with Clerk?',
      default: true,
      when: (answers) => answers.template === 'default',
    },
    {
      type: 'confirm',
      name: 'includeDatabase',
      message: 'Include database setup with Drizzle ORM?',
      default: true,
      when: (answers) => answers.template === 'default',
    },
    {
      type: 'list',
      name: 'database',
      message: 'Which database would you like to use?',
      choices: [
        { name: 'PostgreSQL (recommended)', value: 'postgresql' },
        { name: 'MySQL', value: 'mysql' },
        { name: 'SQLite', value: 'sqlite' },
      ],
      default: 'postgresql',
      when: (answers) => answers.includeDatabase,
    },
    {
      type: 'confirm',
      name: 'includeExamples',
      message: 'Include example components and pages?',
      default: true,
    },
    {
      type: 'confirm',
      name: 'initializeGit',
      message: 'Initialize a git repository?',
      default: !config.skipGit,
    },
    {
      type: 'confirm',
      name: 'installDependencies',
      message: 'Install dependencies now?',
      default: !config.skipInstall,
    },
  ]);

  return {
    ...config,
    ...answers,
    skipInstall: !answers.installDependencies,
    skipGit: !answers.initializeGit,
  };
}

function validateProjectName(name) {
  const validation = validateNpmName(name);
  if (!validation.validForNewPackages) {
    const errors = validation.errors || [];
    const warnings = validation.warnings || [];
    throw new Error(`Invalid project name: ${[...errors, ...warnings].join(', ')}`);
  }
}

module.exports = {
  getProjectConfig,
  validateProjectName,
};