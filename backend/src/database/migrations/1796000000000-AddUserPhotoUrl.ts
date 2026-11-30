import { MigrationInterface, QueryRunner } from 'typeorm';

// Adds the optional profile photo URL to usuario (profile screen, DF).
export class AddUserPhotoUrl1796000000000 implements MigrationInterface {
  name = 'AddUserPhotoUrl1796000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "usuario" ADD "foto_url" character varying`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "usuario" DROP COLUMN "foto_url"`);
  }
}
