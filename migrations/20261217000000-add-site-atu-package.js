const TABLE_NAME = 'site_atu_package';
const SITE_ID_UNIQUE_INDEX_NAME = `${TABLE_NAME}_unique_site_id_idx`;
const SCHEMA = {
  id: {
    type: 'int',
    primaryKey: true,
    autoIncrement: true,
  },
  siteId: {
    type: 'int',
    notNull: true,
    foreignKey: {
      name: `${TABLE_NAME}_site_id_fk`,
      table: 'site',
      rules: {
        onDelete: 'CASCADE',
        onUpdate: 'RESTRICT',
      },
      mapping: 'id',
    },
  },
  data: {
    type: 'jsonb',
    defaultValue: '{}',
  },
  schemaVersion: {
    type: 'int',
    notNull: true,
    defaultValue: 1,
  },
  updatedById: {
    type: 'int',
    allowNull: true,
    foreignKey: {
      name: `${TABLE_NAME}_updated_by_id_fk`,
      table: 'user',
      rules: {
        onUpdate: 'RESTRICT',
      },
      mapping: 'id',
    },
  },
  createdAt: {
    type: 'timestamp',
    notNull: true,
  },
  updatedAt: {
    type: 'timestamp',
    notNull: true,
  },
};

exports.up = async (db) => {
  await db.createTable(TABLE_NAME, SCHEMA);
  await db.addIndex(TABLE_NAME, SITE_ID_UNIQUE_INDEX_NAME, 'siteId', true);
};

exports.down = async (db) => {
  await db.removeIndex(TABLE_NAME, SITE_ID_UNIQUE_INDEX_NAME);
  await db.dropTable(TABLE_NAME);
};
