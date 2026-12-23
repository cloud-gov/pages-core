const { expect } = require('chai');
const request = require('supertest');
const sinon = require('sinon');
const csrfToken = require('../support/csrfToken');
const { authenticatedSession } = require('../support/session');
const { createSiteUserOrg } = require('../support/site-user');
const app = require('../../../app');
const { Site, SiteAtuPackage } = require('../../../api/models');
const EventCreator = require('../../../api/services/EventCreator');
const completeData = require('../support/atuPackageData');

const banner = 'required for a complete package are missing';

function clean() {
  return Promise.all([
    SiteAtuPackage.truncate({ force: true, cascade: true }),
    Site.truncate({ force: true, cascade: true }),
  ]);
}

describe('Site ATU Package API', () => {
  beforeEach(async () => {
    sinon.stub(EventCreator, 'audit').resolves();
    await clean();
  });

  afterEach(async () => {
    sinon.restore();
    await clean();
  });

  describe('when FEATURE_SITE_ATU_PACKAGE is off', () => {
    let original;

    beforeEach(() => {
      original = process.env.FEATURE_SITE_ATU_PACKAGE;
      process.env.FEATURE_SITE_ATU_PACKAGE = 'false';
    });

    afterEach(() => {
      if (original === undefined) {
        delete process.env.FEATURE_SITE_ATU_PACKAGE;
      } else {
        process.env.FEATURE_SITE_ATU_PACKAGE = original;
      }
    });

    it('returns 404 with a general message', async () => {
      const { user, site } = await createSiteUserOrg();
      const cookie = await authenticatedSession(user);

      const { body } = await request(app)
        .get(`/v0/site/${site.id}/atu-package`)
        .set('Cookie', cookie)
        .expect(404);

      expect(body.message).to.eq('The ATU package is not available for this site.');
    });
  });

  describe('GET /v0/site/:site_id/atu-package', () => {
    describe('when the site has no package', () => {
      it('returns an empty package with missing fields', async () => {
        const { user, site } = await createSiteUserOrg();
        const cookie = await authenticatedSession(user);

        const { body } = await request(app)
          .get(`/v0/site/${site.id}/atu-package`)
          .set('Cookie', cookie)
          .expect(200);

        expect(body.id).to.be.null;
        expect(body.data).to.deep.eq({});
        expect(body.missingFields).to.include('website.name');
      });
    });
  });

  describe('PUT /v0/site/:site_id/atu-package', () => {
    async function save(site, user, data) {
      const cookie = await authenticatedSession(user);

      return request(app)
        .put(`/v0/site/${site.id}/atu-package`)
        .set('Cookie', cookie)
        .set('x-csrf-token', csrfToken.getToken())
        .type('json')
        .send({ data })
        .expect(200);
    }

    describe('when the site has no package', () => {
      it('creates the package', async () => {
        const { user, site } = await createSiteUserOrg();
        const data = { website: { name: 'Example' } };

        const { body } = await save(site, user, data);

        const saved = await SiteAtuPackage.findOne({ where: { siteId: site.id } });
        expect(body.data).to.deep.eq(data);
        expect(saved.data).to.deep.eq(data);
        expect(body.missingFields).not.to.include('website.name');
      });
    });

    describe('when the site has a package', () => {
      it('updates the package', async () => {
        const { user, site } = await createSiteUserOrg();
        await SiteAtuPackage.create({
          siteId: site.id,
          data: { website: { name: 'Old' } },
        });

        await save(site, user, completeData);

        const packages = await SiteAtuPackage.findAll({ where: { siteId: site.id } });
        expect(packages).to.have.length(1);
        expect(packages[0].data).to.deep.eq(completeData);
        expect(EventCreator.audit.calledOnce).to.be.true;
      });
    });
  });

  describe('GET /v0/site/:site_id/atu-package/document', () => {
    describe('when the site has a package', () => {
      it('renders the document with the saved data', async () => {
        const { user, site } = await createSiteUserOrg();
        await SiteAtuPackage.create({
          siteId: site.id,
          data: { website: { name: 'Example' } },
        });
        const cookie = await authenticatedSession(user);

        const { text } = await request(app)
          .get(`/v0/site/${site.id}/atu-package/document`)
          .set('Cookie', cookie)
          .expect('Content-Type', /html/)
          .expect(200);

        expect(text).to.include('Authority to Use (ATU) Package');
        expect(text).to.include('Example');
      });
    });
  });

  describe('GET /v0/site/:site_id/atu-package/preview', () => {
    async function preview(site, user) {
      const cookie = await authenticatedSession(user);

      const { body } = await request(app)
        .get(`/v0/site/${site.id}/atu-package/preview`)
        .set('Cookie', cookie)
        .expect(200);

      return body.html;
    }

    describe('when the package is incomplete', () => {
      it('lists the missing fields', async () => {
        const { user, site } = await createSiteUserOrg();

        const html = await preview(site, user);

        expect(html).to.include('Authority to Use (ATU) Package');
        expect(html).to.include(banner);
      });
    });

    describe('when the package is complete', () => {
      it('renders the saved data without missing fields', async () => {
        const { user, site } = await createSiteUserOrg();
        await SiteAtuPackage.create({ siteId: site.id, data: completeData });

        const html = await preview(site, user);

        expect(html).to.include('Office of the CIO');
        expect(html).not.to.include(banner);
      });
    });
  });
});
