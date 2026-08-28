const fs = require('fs-extra');
const path = require('path');
const Handlebars = require('handlebars');

const TEMPLATE_FILE_PATHS = new Set([
  'package.json',
  'README.md',
  '.env.example',
  '_env.example',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/components/layout/header.tsx',
  'src/lib/config/env.ts',
]);

class TemplateProcessor {
  constructor(config, templateRoot) {
    this.config = config;
    this.templateRoot = templateRoot;
    this.setupHelpers();
  }

  setupHelpers() {
    // Register Handlebars helpers
    Handlebars.registerHelper('if_eq', function(a, b, options) {
      if (a === b) {
        return options.fn(this);
      }
      return options.inverse(this);
    });

    Handlebars.registerHelper('unless_eq', function(a, b, options) {
      if (a !== b) {
        return options.fn(this);
      }
      return options.inverse(this);
    });

    Handlebars.registerHelper('json', function(context) {
      return JSON.stringify(context, null, 2);
    });
  }

  async processFile(sourcePath, targetPath) {
    const content = await fs.readFile(sourcePath, 'utf8');
    
    // Check if file should be processed as template
    if (this.shouldProcessAsTemplate(sourcePath)) {
      const template = Handlebars.compile(content);
      const processedContent = template(this.getTemplateContext());
      await fs.writeFile(targetPath, processedContent);
    } else {
      // Copy file as-is
      await fs.copy(sourcePath, targetPath);
    }
  }

  shouldProcessAsTemplate(filePath) {
    const relativePath = this.templateRoot
      ? path.relative(this.templateRoot, filePath)
      : path.basename(filePath);
    const normalizedPath = relativePath.split(path.sep).join('/');
    return TEMPLATE_FILE_PATHS.has(normalizedPath);
  }

  getTemplateContext() {
    return {
      projectName: this.config.projectName,
      projectNameCamelCase: this.toCamelCase(this.config.projectName),
      projectNamePascalCase: this.toPascalCase(this.config.projectName),
      projectNameKebabCase: this.toKebabCase(this.config.projectName),
      includeAuth: this.config.includeAuth !== false,
      includeDatabase: this.config.includeDatabase !== false,
      includeExamples: this.config.includeExamples !== false,
      database: this.config.database || 'postgresql',
      packageManager: this.config.packageManager || 'npm',
      template: this.config.template || 'default',
      year: new Date().getFullYear(),
      // Database URLs for different databases
      databaseUrl: this.getDatabaseUrl(),
      // Package manager commands
      pmRun: this.getPackageManagerCommand('run'),
      pmInstall: this.getPackageManagerCommand('install'),
      pmAdd: this.getPackageManagerCommand('add'),
    };
  }

  getDatabaseUrl() {
    const dbName = this.toKebabCase(this.config.projectName);
    switch (this.config.database) {
      case 'mysql':
        return `mysql://user:password@localhost:3306/${dbName}`;
      case 'sqlite':
        return `file:./${dbName}.db`;
      case 'postgresql':
      default:
        return `postgresql://user:password@localhost:5432/${dbName}`;
    }
  }

  getPackageManagerCommand(command) {
    const pm = this.config.packageManager || 'npm';
    const commands = {
      npm: {
        install: 'npm install',
        add: 'npm install',
        run: 'npm run',
      },
      yarn: {
        install: 'yarn',
        add: 'yarn add',
        run: 'yarn',
      },
      pnpm: {
        install: 'pnpm install',
        add: 'pnpm add',
        run: 'pnpm',
      },
      bun: {
        install: 'bun install',
        add: 'bun add',
        run: 'bun run',
      },
    };
    return commands[pm]?.[command] || commands.npm[command];
  }

  // Utility functions for string transformation
  toCamelCase(str) {
    return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase()).replace(/^[A-Z]/, (g) => g.toLowerCase());
  }

  toPascalCase(str) {
    return this.toCamelCase(str).replace(/^[a-z]/, (g) => g.toUpperCase());
  }

  toKebabCase(str) {
    return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  }

  // Process template conditionals
  shouldIncludeFile(filePath) {
    const fileName = path.basename(filePath);
    const normalizedPath = filePath.split(path.sep).join('/');

    // Skip auth-related files if auth is disabled
    if (!this.config.includeAuth && (
      normalizedPath.includes('/(auth)/') ||
      normalizedPath.includes('/auth/') ||
      normalizedPath.includes('/components/auth/') ||
      normalizedPath.includes('/lib/auth/') ||
      normalizedPath.includes('/(protected)/') ||
      normalizedPath.endsWith('/src/middleware.ts') ||
      normalizedPath.includes('clerk') ||
      fileName.includes('auth')
    )) {
      return false;
    }

    // Skip database-related files if database is disabled
    if (!this.config.includeDatabase && (
      normalizedPath.includes('/db/') ||
      normalizedPath.includes('drizzle') ||
      fileName.includes('schema') ||
      fileName === 'docker-compose.yml'
    )) {
      return false;
    }

    // Skip example files if examples are disabled
    if (!this.config.includeExamples && (
      normalizedPath.includes('/examples/') ||
      normalizedPath.includes('todo') ||
      normalizedPath.includes('/(protected)/dashboard') ||
      normalizedPath.endsWith('/src/lib/api/queries.ts') ||
      fileName.includes('example')
    )) {
      return false;
    }

    return true;
  }

  // Transform file paths based on config
  transformPath(originalPath) {
    let newPath = originalPath;

    // Rename special files
    if (path.basename(newPath) === '_gitignore') {
      newPath = newPath.replace('_gitignore', '.gitignore');
    }
    if (path.basename(newPath) === '_env.example') {
      newPath = newPath.replace('_env.example', '.env.example');
    }

    return newPath;
  }
}

module.exports = TemplateProcessor;
