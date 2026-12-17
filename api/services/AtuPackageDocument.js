const path = require('path');
const nunjucks = require('nunjucks');
const { OrganizationRole, SiteAtuPackage } = require('../models');
const { getMissingFields } = require('../utils/atuPackageSchema');
const { getMissingSections } = require('../utils/atuPackageMissingSections');

const CONTENT_TEMPLATE = 'atu-package/content.njk';
const DOCUMENT_TEMPLATE = 'atu-package/document.njk';

const environment = new nunjucks.Environment(
  new nunjucks.FileSystemLoader(path.join(__dirname, '../../views')),
  { autoescape: true },
);

function serializeMember(organizationRole) {
  const { Role, User } = organizationRole;

  return {
    email: User.UAAIdentity?.email || User.email,
    role: Role.name,
  };
}

async function buildContext(site) {
  const [atuPackage, organizationRoles] = await Promise.all([
    SiteAtuPackage.findOne({
      where: {
        siteId: site.id,
      },
    }),
    OrganizationRole.forOrganization({ id: site.organizationId }).findAll(),
  ]);

  const data = atuPackage?.data || {};
  const missingFields = getMissingFields(data);
  const members = organizationRoles
    .map(serializeMember)
    .sort((a, b) => a.email.localeCompare(b.email));

  return {
    data,
    missingFields,
    missingSections: getMissingSections(data, missingFields),
    isMissing: (path) =>
      missingFields.some((field) => field === path || field.startsWith(`${path}.`)),
    members,
    editUrl: `/sites/${site.id}/atu-package/form`,
  };
}

async function renderContent(site) {
  const context = await buildContext(site);

  return environment.render(CONTENT_TEMPLATE, context);
}

async function renderDocument(site, pageContext = {}) {
  const context = await buildContext(site);

  return environment.render(DOCUMENT_TEMPLATE, { ...pageContext, ...context });
}

module.exports = {
  buildContext,
  renderContent,
  renderDocument,
};
