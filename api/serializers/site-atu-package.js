const { pick } = require('../utils');
const { getMissingFields } = require('../utils/atuPackageSchema');
const { getMissingSections } = require('../utils/atuPackageMissingSections');

const allowedAttributes = [
  'id',
  'siteId',
  'data',
  'schemaVersion',
  'createdAt',
  'updatedAt',
];

function missingAttributes(data) {
  const missingFields = getMissingFields(data);

  return {
    missingFields,
    missingSections: getMissingSections(data, missingFields).map(
      ({ title, missing }) => ({ title, missing }),
    ),
  };
}

function serialize(atuPackage) {
  const object = atuPackage.get({
    plain: true,
  });

  return {
    ...pick(allowedAttributes, object),
    ...missingAttributes(object.data),
  };
}

function serializeEmpty(siteId) {
  return {
    id: null,
    siteId,
    data: {},
    schemaVersion: 1,
    createdAt: null,
    updatedAt: null,
    ...missingAttributes({}),
  };
}

module.exports = {
  serialize,
  serializeEmpty,
};
