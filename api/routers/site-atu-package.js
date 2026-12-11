const router = require('express').Router();
const Controller = require('../controllers/site-atu-package');
const { csrfProtection, sessionAuth } = require('../middlewares');

router.use(csrfProtection);

router.get('/site/:site_id/atu-package', sessionAuth, Controller.find);
router.put('/site/:site_id/atu-package', sessionAuth, Controller.update);
router.get('/site/:site_id/atu-package/document', sessionAuth, Controller.document);
router.get('/site/:site_id/atu-package/preview', sessionAuth, Controller.preview);
module.exports = router;
