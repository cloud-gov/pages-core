const { pick } = require('../utils');
const { getMissingFields } = require('../utils/atuPackageSchema');
const { getMissingSections } = require('../utils/atuPackageMissingSections');

const allowedAttributes = ['id', 'siteId', 'data', 'createdAt', 'updatedAt'];

function serialize(atuPackage) {
  const object = atuPackage.get({
    plain: true,
  });
  const missingFields = getMissingFields(object.data);
  const missingSections = getMissingSections(object.data, missingFields).map(
    ({ title, missing }) => ({ title, missing }),
  );

  return {
    ...pick(allowedAttributes, object),
    missingFields,
    missingSections,
  };
}

module.exports = {
  serialize,
};
