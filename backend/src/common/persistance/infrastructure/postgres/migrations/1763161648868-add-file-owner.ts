import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFileOwner1763161648868 implements MigrationInterface {
  name = 'AddFileOwner1763161648868';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "files" ADD "ownerId" character varying NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "files" DROP COLUMN "ownerId"`);
  }
}
