const fs = require('fs-extra');
const path = require('path');

const TEMPLATE_DETAILS = {
  default: {
    label: 'Default',
    description: 'Full-featured Next.js app with all integrations',
  },
  minimal: {
    label: 'Minimal',
    description: 'Basic Next.js + TypeScript + Tailwind',
  },
  'api-only': {
    label: 'API-only',
    description: 'Backend-focused with tRPC',
  },
};

async function getAvailableTemplates() {
  const templatesDir = path.join(__dirname, '..', 'templates');
  try {
    const entries = await fs.readdir(templatesDir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    return ['default'];
  }
}

function getTemplateDisplayName(name) {
  const detail = TEMPLATE_DETAILS[name];
  if (detail) {
    return detail.label;
  }
  return name
    .split(/[-_]/g)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function getTemplateDescription(name) {
  return TEMPLATE_DETAILS[name]?.description;
}

function getTemplateChoices(templates) {
  return templates.map((name) => {
    const label = getTemplateDisplayName(name);
    const description = getTemplateDescription(name);
    return {
      name: description ? `${label} - ${description}` : label,
      value: name,
    };
  });
}

module.exports = {
  getAvailableTemplates,
  getTemplateChoices,
  getTemplateDescription,
  getTemplateDisplayName,
};
