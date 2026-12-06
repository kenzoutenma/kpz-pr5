import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateVetClinic1796563880754 implements MigrationInterface {
  name = 'CreateVetClinic1796563880754';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "veterinarians" (
                "id" SERIAL NOT NULL,
                "full_name" character varying(100) NOT NULL,
                "specialization" character varying(100),
                "phone" character varying(20),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_a68520babb0d0d23dd052e8dc76" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "clinic_services" (
                "id" SERIAL NOT NULL,
                "name" character varying(100) NOT NULL,
                "category" character varying(50) NOT NULL,
                "base_price" numeric(10, 2) NOT NULL,
                "duration_minutes" integer NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_804d7513437e76b2ad5357acfd9" UNIQUE ("name"),
                CONSTRAINT "PK_f351cd55bc942f6a5ac36abf3fe" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "appointments" (
                "id" SERIAL NOT NULL,
                "scheduled_at" TIMESTAMP NOT NULL,
                "status" character varying(20) NOT NULL DEFAULT 'PENDING',
                "cancel_reason" character varying(255),
                "pet_id" integer NOT NULL,
                "veterinarian_id" integer NOT NULL,
                "service_id" integer NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_4a437a9a27e948726b8bb3e36ad" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "owners" (
                "id" SERIAL NOT NULL,
                "full_name" character varying(100) NOT NULL,
                "phone" character varying(20) NOT NULL,
                "email" character varying(100),
                "address" character varying(255),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_f9635fa45f0cc7d71023abb3307" UNIQUE ("phone"),
                CONSTRAINT "UQ_df4ef717018c5dc7bd3f4ab0de5" UNIQUE ("email"),
                CONSTRAINT "PK_42838282f2e6b216301a70b02d6" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "pets" (
                "id" SERIAL NOT NULL,
                "name" character varying(50) NOT NULL,
                "species" character varying(30) NOT NULL,
                "breed" character varying(50),
                "birth_date" date,
                "sex" character varying(1) NOT NULL,
                "chip_number" character varying(15),
                "owner_id" integer NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_ce348a45680587a1ba07d0e6e4a" UNIQUE ("chip_number"),
                CONSTRAINT "PK_d01e9e7b4ada753c826720bee8b" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "veterinarian_services" (
                "veterinarians_id" integer NOT NULL,
                "clinic_services_id" integer NOT NULL,
                CONSTRAINT "PK_daf529f18af13595e1db7a22002" PRIMARY KEY ("veterinarians_id", "clinic_services_id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_bec1b8a32ea2c15d089a6bbf8e" ON "veterinarian_services" ("veterinarians_id")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9862671feaf6fc3cf8bfc3c8c8" ON "veterinarian_services" ("clinic_services_id")
        `);
    await queryRunner.query(`
            ALTER TABLE "appointments"
            ADD CONSTRAINT "FK_47439f4739409e7e27f2e5444d5" FOREIGN KEY ("pet_id") REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "appointments"
            ADD CONSTRAINT "FK_928986ec679d42f78b139bff0f5" FOREIGN KEY ("veterinarian_id") REFERENCES "veterinarians"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "appointments"
            ADD CONSTRAINT "FK_2a2088e8eaa8f28d8de2bdbb857" FOREIGN KEY ("service_id") REFERENCES "clinic_services"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "pets"
            ADD CONSTRAINT "FK_d6c565fded8031d4cdd54fe1043" FOREIGN KEY ("owner_id") REFERENCES "owners"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "veterinarian_services"
            ADD CONSTRAINT "FK_bec1b8a32ea2c15d089a6bbf8ea" FOREIGN KEY ("veterinarians_id") REFERENCES "veterinarians"("id") ON DELETE CASCADE ON UPDATE CASCADE
        `);
    await queryRunner.query(`
            ALTER TABLE "veterinarian_services"
            ADD CONSTRAINT "FK_9862671feaf6fc3cf8bfc3c8c8b" FOREIGN KEY ("clinic_services_id") REFERENCES "clinic_services"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "veterinarian_services" DROP CONSTRAINT "FK_9862671feaf6fc3cf8bfc3c8c8b"
        `);
    await queryRunner.query(`
            ALTER TABLE "veterinarian_services" DROP CONSTRAINT "FK_bec1b8a32ea2c15d089a6bbf8ea"
        `);
    await queryRunner.query(`
            ALTER TABLE "pets" DROP CONSTRAINT "FK_d6c565fded8031d4cdd54fe1043"
        `);
    await queryRunner.query(`
            ALTER TABLE "appointments" DROP CONSTRAINT "FK_2a2088e8eaa8f28d8de2bdbb857"
        `);
    await queryRunner.query(`
            ALTER TABLE "appointments" DROP CONSTRAINT "FK_928986ec679d42f78b139bff0f5"
        `);
    await queryRunner.query(`
            ALTER TABLE "appointments" DROP CONSTRAINT "FK_47439f4739409e7e27f2e5444d5"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9862671feaf6fc3cf8bfc3c8c8"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_bec1b8a32ea2c15d089a6bbf8e"
        `);
    await queryRunner.query(`
            DROP TABLE "veterinarian_services"
        `);
    await queryRunner.query(`
            DROP TABLE "pets"
        `);
    await queryRunner.query(`
            DROP TABLE "owners"
        `);
    await queryRunner.query(`
            DROP TABLE "appointments"
        `);
    await queryRunner.query(`
            DROP TABLE "clinic_services"
        `);
    await queryRunner.query(`
            DROP TABLE "veterinarians"
        `);
  }
}
