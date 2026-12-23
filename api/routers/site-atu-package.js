const router = require('express').Router();
const Controller = require('../controllers/site-atu-package');
const { csrfProtection, sessionAuth } = require('../middlewares');
const Features = require('../features');

const requireAtuPackageFeature = (req, res, next) => {
  if (!Features.enabled(Features.Flags.FEATURE_SITE_ATU_PACKAGE)) {
    return res.notFound({
      message: 'The ATU package is not available for this site.',
    });
  }

  return next();
};

router.use('/site/:site_id/atu-package', requireAtuPackageFeature);
router.use(csrfProtection);

router.get('/site/:site_id/atu-package', sessionAuth, Controller.find);
router.put('/site/:site_id/atu-package', sessionAuth, Controller.update);
router.get('/site/:site_id/atu-package/document', sessionAuth, Controller.document);
router.get('/site/:site_id/atu-package/preview', sessionAuth, Controller.preview);
module.exports = router;
