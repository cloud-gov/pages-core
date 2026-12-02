const TABLE_NAME = 'organization';
const USER_ID = 'deletedBy';
const USER_ID_COLUMN_TYPE = {
  type: 'int',
  allowNull: true,
};

exports.up = async (db) => {
  await db.addColumn(TABLE_NAME, USER_ID, USER_ID_COLUMN_TYPE);
};

exports.down = async (db) => {
  await db.removeColumn(TABLE_NAME, USER_ID, USER_ID_COLUMN_TYPE);
};
