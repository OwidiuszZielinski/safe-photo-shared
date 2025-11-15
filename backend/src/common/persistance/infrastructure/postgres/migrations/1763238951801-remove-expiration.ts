import { MigrationInterface, QueryRunner } from 'typeorm';

export class RemoveExpiration1763238951801 implements MigrationInterface {
  name = 'RemoveExpiration1763238951801';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shared_media_items" DROP COLUMN "expiresAt"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shared_media_items" ADD "expiresAt" TIMESTAMP`,
    );
  }
}
