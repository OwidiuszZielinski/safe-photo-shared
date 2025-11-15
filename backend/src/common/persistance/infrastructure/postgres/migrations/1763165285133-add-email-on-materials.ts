import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEmailOnMaterials1763165285133 implements MigrationInterface {
  name = 'AddEmailOnMaterials1763165285133';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "media_library_items"`);

    await queryRunner.query(
      `ALTER TABLE "media_library_items" DROP COLUMN "description"`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_library_items" DROP COLUMN "tags"`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_library_items" ADD "userEmail" character varying NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "media_library_items" DROP COLUMN "userEmail"`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_library_items" ADD "tags" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_library_items" ADD "description" text`,
    );
  }
}
