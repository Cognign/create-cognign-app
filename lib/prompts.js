const inquirer = require('inquirer');
const chalk = require('chalk');
const validateNpmName = require('validate-npm-package-name');
const { detectPackageManager } = require('./setup-utils');
const { getAvailableTemplates, getTemplateChoices } = require('./templates');

function resolveOption(options, optionSources, key) {
  if (optionSources?.[key] === 'cli') {
    return options[key];
  }
  return undefined;
}

function normalizeConfig(config) {
  const normalized = { ...config };

  if (normalized.template !== 'default') {
    normalized.includeAuth = false;
    normalized.includeDatabase = false;
    normalized.includeExamples = false;
  }

  if (!normalized.includeAuth) {
    normalized.includeDatabase = false;
    normalized.includeExamples = false;
  }

  if (!normalized.includeDatabase) {
    normalized.includeExamples = false;
  }

  return normalized;
}

async function getProjectConfig(projectName, options) {
  const detectedPm = await detectPackageManager();
  const optionSources = options.optionSources || {};
  const availableTemplates = await getAvailableTemplates();
  const templateChoices = getTemplateChoices(availableTemplates);

  const config = {
    projectName,
    template: options.template || 'default',
    packageManager:
      optionSources.packageManager === 'cli'
        ? options.packageManager
        : detectedPm || 'npm',
    skipInstall: options.skipInstall || false,
    skipGit: options.skipGit || false,
    interactive: options.interactive !== false,
    includeAuth: resolveOption(options, optionSources, 'includeAuth') ?? true,
    includeDatabase: resolveOption(options, optionSources, 'includeDatabase') ?? true,
    includeExamples: resolveOption(options, optionSources, 'includeExamples') ?? true,
    database: 'postgresql',
  };

  if (!availableTemplates.includes(config.template) && optionSources.template !== 'cli') {
    config.template = availableTemplates[0] || 'default';
  }

  if (!config.projectName) {
    if (!config.interactive) {
      throw new Error('Project name is required when running in non-interactive mode.');
    }
    const { name } = await inquirer.prompt([
      {
        type: 'input',
        name: 'name',
        message: 'What is your project name?',
        default: 'my-modern-app',
        validate: (input) => {
          try {
            validateProjectName(input);
            return true;
          } catch (error) {
            return error.message;
          }
        },
      },
    ]);
    config.projectName = name;
  }

  if (!config.interactive) {
    return normalizeConfig(config);
  }

  console.log(chalk.blue("\n🔧 Let's configure your project:\n"));

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'template',
      message: 'Which template would you like to use?',
      choices: templateChoices,
      default: config.template,
      when: () => templateChoices.length > 1 && optionSources.template !== 'cli',
    },
    {
      type: 'list',
      name: 'packageManager',
      message: 'Which package manager would you like to use?',
      choices: [
        { name: 'npm', value: 'npm' },
        { name: 'yarn', value: 'yarn' },
        { name: 'pnpm', value: 'pnpm' },
        { name: 'bun', value: 'bun' },
      ],
      default: config.packageManager,
      when: () => optionSources.packageManager !== 'cli',
    },
    {
      type: 'confirm',
      name: 'includeAuth',
      message: 'Include authentication with Clerk?',
      default: config.includeAuth,
      when: (answers) =>
        (answers.template ?? config.template) === 'default' &&
        optionSources.includeAuth !== 'cli',
    },
    {
      type: 'confirm',
      name: 'includeDatabase',
      message: 'Include database setup with Drizzle ORM?',
      default: config.includeDatabase,
      when: (answers) =>
        (answers.template ?? config.template) === 'default' &&
        (answers.includeAuth ?? config.includeAuth) &&
        optionSources.includeDatabase !== 'cli',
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
      default: config.database,
      when: (answers) => (answers.includeDatabase ?? config.includeDatabase),
    },
    {
      type: 'confirm',
      name: 'includeExamples',
      message: 'Include example components and pages?',
      default: config.includeExamples,
      when: (answers) =>
        (answers.template ?? config.template) === 'default' &&
        (answers.includeDatabase ?? config.includeDatabase) &&
        optionSources.includeExamples !== 'cli',
    },
    {
      type: 'confirm',
      name: 'initializeGit',
      message: 'Initialize a git repository?',
      default: !config.skipGit,
      when: () => !config.skipGit,
    },
    {
      type: 'confirm',
      name: 'installDependencies',
      message: 'Install dependencies now?',
      default: !config.skipInstall,
      when: () => !config.skipInstall,
    },
  ]);

  const merged = {
    ...config,
    ...answers,
    skipInstall:
      answers.installDependencies === undefined
        ? config.skipInstall
        : !answers.installDependencies,
    skipGit:
      answers.initializeGit === undefined ? config.skipGit : !answers.initializeGit,
  };

  return normalizeConfig(merged);
}

function validateProjectName(name) {
  if (name.includes('..')) {
    throw new Error('Project name cannot contain relative path traversal ".."');
  }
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
