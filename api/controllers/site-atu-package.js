const { defaultContext, wrapHandlers } = require('../utils');
const { serialize, serializeEmpty } = require('../serializers/site-atu-package');
const EventCreator = require('../services/EventCreator');
const AtuPackageDocument = require('../services/AtuPackageDocument');
const { isSiteUser } = require('../authorizers/utils');
const { validateAtuPackageData } = require('../utils/atuPackageSchema');
const { CustomError } = require('../utils/validators');
const { SiteAtuPackage, Event } = require('../models');

function validate({ data } = {}) {
  if (data === undefined) {
    throw new CustomError('ATU package data is required.');
  }

  const errors = validateAtuPackageData(data);

  if (errors.length > 0) {
    throw new CustomError(`ATU package data is not valid: ${errors.join('; ')}`);
  }

  return { data };
}

module.exports = wrapHandlers({
  async find(req, res) {
    const { params, user } = req;
    const site = await isSiteUser(user.id, params.site_id);

    const atuPackage = await SiteAtuPackage.findOne({
      where: {
        siteId: site.id,
      },
    });

    const json = atuPackage ? serialize(atuPackage) : serializeEmpty(site.id);

    return res.ok(json);
  },

  async update(req, res) {
    const { body, params, user } = req;
    const site = await isSiteUser(user.id, params.site_id);

    const { data } = validate(body);

    const [atuPackage] = await SiteAtuPackage.upsert(
      {
        siteId: site.id,
        data,
        updatedById: user.id,
      },
      {
        conflictFields: ['siteId'],
      },
    );

    EventCreator.audit(Event.labels.USER_ACTION, user, 'SiteAtuPackage Updated', {
      siteAtuPackage: {
        id: atuPackage.id,
        siteId: site.id,
      },
    });

    const json = serialize(atuPackage);

    return res.ok(json);
  },

  async document(req, res) {
    const { params, user } = req;
    const site = await isSiteUser(user.id, params.site_id);
    const html = await AtuPackageDocument.renderDocument(site, defaultContext(req, res));

    return res.type('html').send(html);
  },

  async preview(req, res) {
    const { params, user } = req;
    const site = await isSiteUser(user.id, params.site_id);
    const html = await AtuPackageDocument.renderContent(site);

    return res.ok({ html });
  },
});
