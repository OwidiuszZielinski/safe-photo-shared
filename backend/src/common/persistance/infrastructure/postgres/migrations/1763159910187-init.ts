import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1763159910187 implements MigrationInterface {
  name = 'Init1763159910187';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "files" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "mimetype" character varying NOT NULL, "size" integer NOT NULL, "key" character varying NOT NULL, "fileMetadata" json, "storageMetadata" json, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_6c16b9093a142e0e7613b04a3d9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."media_library_items_status_enum" AS ENUM('active', 'deleted')`,
    );
    await queryRunner.query(
      `CREATE TABLE "media_library_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "fileId" uuid NOT NULL, "userId" uuid NOT NULL, "title" character varying, "description" text, "tags" text, "status" "public"."media_library_items_status_enum" NOT NULL DEFAULT 'active', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_a5342dc6450bf09f944ae57e765" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "shared_media_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "mediaItemId" uuid NOT NULL, "ownerId" uuid NOT NULL, "sharedWithUserId" uuid NOT NULL, "expiresAt" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_ca436f9386a059daf091ac7e776" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_library_items" ADD CONSTRAINT "FK_0dbbb3d9422ff21d334ba9db32b" FOREIGN KEY ("fileId") REFERENCES "files"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "shared_media_items" ADD CONSTRAINT "FK_a8a6f25d4478c7ca1298fc278b4" FOREIGN KEY ("mediaItemId") REFERENCES "media_library_items"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "shared_media_items" DROP CONSTRAINT "FK_a8a6f25d4478c7ca1298fc278b4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "media_library_items" DROP CONSTRAINT "FK_0dbbb3d9422ff21d334ba9db32b"`,
    );
    await queryRunner.query(`DROP TABLE "shared_media_items"`);
    await queryRunner.query(`DROP TABLE "media_library_items"`);
    await queryRunner.query(
      `DROP TYPE "public"."media_library_items_status_enum"`,
    );
    await queryRunner.query(`DROP TABLE "files"`);
  }
}
