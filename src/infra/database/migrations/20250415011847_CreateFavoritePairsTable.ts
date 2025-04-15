import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  return knex.schema.createTable('favorite_pairs', (table) => {
    table.uuid('id');

    // Character properties
    table.string('characterName', 255).notNullable();
    table.string('characterImage', 255).notNullable();
    table.string('characterSpecies', 255).notNullable();

    // Cats properties
    table.string('catId', 255).notNullable();
    table.string('catImage', 255).notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  return knex.schema.dropTable('favorite_pairs');
}
