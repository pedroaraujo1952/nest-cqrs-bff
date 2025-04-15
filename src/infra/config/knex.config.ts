import type { Knex } from 'knex';

const config: Knex.Config = {
  client: 'sqlite3',
  useNullAsDefault: true,
  connection: {
    filename: 'src/infra/database/database.sqlite3',
  },
};

module.exports = config;
