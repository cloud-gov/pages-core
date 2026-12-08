const { DEFAULT_BUILD_TASK_PARAMS } = require('../api/utils');

const TABLE = 'build_task_type';
const TASK_TYPE_NAME = 'Broken Link Scan';
const env = process.env.APP_ENV || 'local';

exports.up = async (db, callback) => {
  await db.insert(
    TABLE,
    [
      'name',
      'description',
      'metadata',
      'createdAt',
      'updatedAt',
      'runner',
      'startsWhen',
      'url',
    ],
    [
      TASK_TYPE_NAME,
      'This scan checks for broken links using Linkinator as the scanning engine.',
      {
        appName: `pages-broken-links-task-${env}`,
        template: {
          command: `python build-task/main.py -t {{task.Build.url}} -b {{task.Build.id}} -o {{task.Build.Site.owner}} -r {{task.Build.Site.repository}} ${DEFAULT_BUILD_TASK_PARAMS}`,
          disk_in_mb: 4000,
        },
      },
      new Date(),
      new Date(),
      'cf_task',
      'complete',
      'https://validator.w3.org/checklink',
    ],
    callback,
  );
};

exports.down = async (db) => {
  await db.runSql(`delete from "${TABLE}" where name=\'${TASK_TYPE_NAME}\'`);
};
