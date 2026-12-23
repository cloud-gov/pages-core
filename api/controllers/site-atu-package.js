const { defaultContext, wrapHandlers } = require('../utils');
const { serialize } = require('../serializers/site-atu-package');
const EventCreator = require('../services/EventCreator');
const AtuPackageDocument = require('../services/AtuPackageDocument');
const siteAuthorizer = require('../authorizers/site');
const { ValidationError } = require('../utils/validators');
const { SiteAtuPackage, Event } = require('../models');

// @ts-expect-error
function validate({ data } = {}) {
  if (data === undefined) {
    throw new ValidationError('Data is required.');
  }

  return { data };
}

module.exports = wrapHandlers({
  async find(req, res) {
    const { params, user } = req;
    const site = await siteAuthorizer.findOne(user, { id: params.site_id });

    const atuPackage =
      (await SiteAtuPackage.findOne({
        where: {
          siteId: site.id,
        },
      })) || SiteAtuPackage.build({ siteId: site.id });

    const json = serialize(atuPackage);

    return res.ok(json);
  },

  async update(req, res) {
    const { body, params, user } = req;
    const site = await siteAuthorizer.update(user, { id: params.site_id });

    const { data } = validate(body);

    const [atuPackage] = await SiteAtuPackage.upsert(
      {
        siteId: site.id,
        data,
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
    const site = await siteAuthorizer.findOne(user, { id: params.site_id });
    const context = await AtuPackageDocument.buildContext(site);

    return res.render('atu-package/document.njk', {
      ...defaultContext(req, res),
      ...context,
    });
  },

  async preview(req, res) {
    const { params, user } = req;
    const site = await siteAuthorizer.findOne(user, { id: params.site_id });
    const html = await AtuPackageDocument.renderContent(site);

    return res.ok({ html });
  },
});
