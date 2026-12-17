const { isAtuPackageData } = require('../utils/validators');

const associate = ({ Site, SiteAtuPackage, User }) => {
  SiteAtuPackage.belongsTo(Site, {
    foreignKey: 'siteId',
  });
  SiteAtuPackage.belongsTo(User, {
    as: 'updatedBy',
    foreignKey: 'updatedById',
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
      schemaVersion: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      updatedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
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
