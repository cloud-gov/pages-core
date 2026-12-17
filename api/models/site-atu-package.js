const { isAtuPackageData } = require('../utils/validators');

const associate = ({ Site, SiteAtuPackage }) => {
  SiteAtuPackage.belongsTo(Site, {
    foreignKey: 'siteId',
  });
};

module.exports = (sequelize, DataTypes) => {
  const SiteAtuPackage = sequelize.define(
    'SiteAtuPackage',
    {
      siteId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      data: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
        validate: {
          isAtuPackageData,
        },
      },
    },
    {
      tableName: 'site_atu_package',
      timestamps: true,
    },
  );
  SiteAtuPackage.associate = associate;

  return SiteAtuPackage;
};
