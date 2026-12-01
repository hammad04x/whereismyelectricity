-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('SUPER_ADMIN', 'DEPARTMENT_ADMIN', 'EMPLOYEE');

-- CreateEnum
CREATE TYPE "OutageType" AS ENUM ('PLANNED', 'EMERGENCY');

-- CreateEnum
CREATE TYPE "OutageStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'ACTIVE', 'RESTORATION_ESTIMATED', 'RESTORED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OutagePriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "employee_code" TEXT,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'EMPLOYEE',
    "department_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_email_verified" BOOLEAN NOT NULL DEFAULT false,
    "last_login_at" TIMESTAMP(3),
    "password_changed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "contact_email" TEXT,
    "contact_phone" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "states" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "states_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "districts" (
    "id" UUID NOT NULL,
    "state_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "districts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cities" (
    "id" UUID NOT NULL,
    "district_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "villages" (
    "id" UUID NOT NULL,
    "district_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "villages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "areas" (
    "id" UUID NOT NULL,
    "city_id" UUID,
    "village_id" UUID,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "postal_code" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feeders" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "feeder_code" TEXT NOT NULL,
    "department_id" UUID NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "feeders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feeder_areas" (
    "id" UUID NOT NULL,
    "feeder_id" UUID NOT NULL,
    "area_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "feeder_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_area_assignments" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "area_id" UUID,
    "feeder_id" UUID,
    "department_id" UUID NOT NULL,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "employee_area_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outages" (
    "id" UUID NOT NULL,
    "outage_number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "outage_type" "OutageType" NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "OutageStatus" NOT NULL DEFAULT 'DRAFT',
    "priority" "OutagePriority" NOT NULL DEFAULT 'MEDIUM',
    "department_id" UUID NOT NULL,
    "feeder_id" UUID,
    "scheduled_start_at" TIMESTAMP(3),
    "scheduled_end_at" TIMESTAMP(3),
    "actual_start_at" TIMESTAMP(3),
    "actual_restoration_at" TIMESTAMP(3),
    "estimated_restoration_at" TIMESTAMP(3),
    "last_restoration_estimate_at" TIMESTAMP(3),
    "published_at" TIMESTAMP(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "outages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outage_affected_areas" (
    "id" UUID NOT NULL,
    "outage_id" UUID NOT NULL,
    "area_id" UUID,
    "city_id" UUID,
    "village_id" UUID,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "outage_affected_areas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outage_updates" (
    "id" UUID NOT NULL,
    "outage_id" UUID NOT NULL,
    "previous_status" "OutageStatus",
    "new_status" "OutageStatus" NOT NULL,
    "message" TEXT NOT NULL,
    "previous_estimated_restoration_at" TIMESTAMP(3),
    "new_estimated_restoration_at" TIMESTAMP(3),
    "update_type" TEXT NOT NULL,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "outage_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "notification_type" TEXT NOT NULL,
    "reference_type" TEXT,
    "reference_id" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "read_at" TIMESTAMP(3),
    "dismissed_at" TIMESTAMP(3),
    "idempotency_key" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_area_subscriptions" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "email" TEXT,
    "phone" TEXT,
    "area_id" UUID NOT NULL,
    "notification_enabled" BOOLEAN NOT NULL DEFAULT true,
    "preferred_channels" TEXT[] DEFAULT ARRAY['IN_APP']::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "user_area_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "last_used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "actor_id" UUID,
    "actor_type" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT,
    "previous_data" JSONB,
    "new_data" JSONB,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "request_id" TEXT,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_outboxes" (
    "id" UUID NOT NULL,
    "notification_id" UUID,
    "channel" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_attempt_at" TIMESTAMP(3),
    "error_message" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "updated_by" UUID,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "deleted_by" UUID,

    CONSTRAINT "delivery_outboxes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_is_deleted_is_active_idx" ON "users"("is_deleted", "is_active");

-- CreateIndex
CREATE INDEX "users_role_is_deleted_idx" ON "users"("role", "is_deleted");

-- CreateIndex
CREATE INDEX "users_department_id_is_deleted_idx" ON "users"("department_id", "is_deleted");

-- CreateIndex
CREATE UNIQUE INDEX "departments_code_key" ON "departments"("code");

-- CreateIndex
CREATE INDEX "departments_is_deleted_is_active_idx" ON "departments"("is_deleted", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "states_name_key" ON "states"("name");

-- CreateIndex
CREATE UNIQUE INDEX "states_code_key" ON "states"("code");

-- CreateIndex
CREATE INDEX "states_is_deleted_idx" ON "states"("is_deleted");

-- CreateIndex
CREATE INDEX "districts_state_id_is_deleted_idx" ON "districts"("state_id", "is_deleted");

-- CreateIndex
CREATE INDEX "districts_is_deleted_idx" ON "districts"("is_deleted");

-- CreateIndex
CREATE INDEX "cities_district_id_is_deleted_idx" ON "cities"("district_id", "is_deleted");

-- CreateIndex
CREATE INDEX "cities_is_deleted_idx" ON "cities"("is_deleted");

-- CreateIndex
CREATE INDEX "villages_district_id_is_deleted_idx" ON "villages"("district_id", "is_deleted");

-- CreateIndex
CREATE INDEX "villages_is_deleted_idx" ON "villages"("is_deleted");

-- CreateIndex
CREATE INDEX "areas_city_id_is_deleted_idx" ON "areas"("city_id", "is_deleted");

-- CreateIndex
CREATE INDEX "areas_village_id_is_deleted_idx" ON "areas"("village_id", "is_deleted");

-- CreateIndex
CREATE INDEX "areas_is_deleted_idx" ON "areas"("is_deleted");

-- CreateIndex
CREATE INDEX "feeders_department_id_is_deleted_idx" ON "feeders"("department_id", "is_deleted");

-- CreateIndex
CREATE INDEX "feeders_is_deleted_idx" ON "feeders"("is_deleted");

-- CreateIndex
CREATE INDEX "feeder_areas_feeder_id_is_deleted_idx" ON "feeder_areas"("feeder_id", "is_deleted");

-- CreateIndex
CREATE INDEX "feeder_areas_area_id_is_deleted_idx" ON "feeder_areas"("area_id", "is_deleted");

-- CreateIndex
CREATE INDEX "employee_area_assignments_user_id_is_deleted_idx" ON "employee_area_assignments"("user_id", "is_deleted");

-- CreateIndex
CREATE INDEX "employee_area_assignments_area_id_is_deleted_idx" ON "employee_area_assignments"("area_id", "is_deleted");

-- CreateIndex
CREATE INDEX "employee_area_assignments_department_id_is_deleted_idx" ON "employee_area_assignments"("department_id", "is_deleted");

-- CreateIndex
CREATE UNIQUE INDEX "outages_outage_number_key" ON "outages"("outage_number");

-- CreateIndex
CREATE INDEX "outages_is_deleted_status_idx" ON "outages"("is_deleted", "status");

-- CreateIndex
CREATE INDEX "outages_department_id_is_deleted_idx" ON "outages"("department_id", "is_deleted");

-- CreateIndex
CREATE INDEX "outages_outage_type_status_is_deleted_idx" ON "outages"("outage_type", "status", "is_deleted");

-- CreateIndex
CREATE INDEX "outages_scheduled_start_at_is_deleted_idx" ON "outages"("scheduled_start_at", "is_deleted");

-- CreateIndex
CREATE INDEX "outages_estimated_restoration_at_is_deleted_idx" ON "outages"("estimated_restoration_at", "is_deleted");

-- CreateIndex
CREATE INDEX "outage_affected_areas_outage_id_is_deleted_idx" ON "outage_affected_areas"("outage_id", "is_deleted");

-- CreateIndex
CREATE INDEX "outage_affected_areas_area_id_is_deleted_idx" ON "outage_affected_areas"("area_id", "is_deleted");

-- CreateIndex
CREATE INDEX "outage_affected_areas_city_id_is_deleted_idx" ON "outage_affected_areas"("city_id", "is_deleted");

-- CreateIndex
CREATE INDEX "outage_affected_areas_village_id_is_deleted_idx" ON "outage_affected_areas"("village_id", "is_deleted");

-- CreateIndex
CREATE INDEX "outage_updates_outage_id_is_deleted_idx" ON "outage_updates"("outage_id", "is_deleted");

-- CreateIndex
CREATE INDEX "outage_updates_published_at_is_deleted_idx" ON "outage_updates"("published_at", "is_deleted");

-- CreateIndex
CREATE INDEX "notifications_user_id_is_deleted_idx" ON "notifications"("user_id", "is_deleted");

-- CreateIndex
CREATE INDEX "notifications_is_read_is_deleted_idx" ON "notifications"("is_read", "is_deleted");

-- CreateIndex
CREATE INDEX "notifications_idempotency_key_idx" ON "notifications"("idempotency_key");

-- CreateIndex
CREATE INDEX "user_area_subscriptions_user_id_is_deleted_idx" ON "user_area_subscriptions"("user_id", "is_deleted");

-- CreateIndex
CREATE INDEX "user_area_subscriptions_area_id_is_deleted_idx" ON "user_area_subscriptions"("area_id", "is_deleted");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_hash_key" ON "sessions"("token_hash");

-- CreateIndex
CREATE INDEX "sessions_token_hash_is_deleted_idx" ON "sessions"("token_hash", "is_deleted");

-- CreateIndex
CREATE INDEX "sessions_user_id_is_deleted_idx" ON "sessions"("user_id", "is_deleted");

-- CreateIndex
CREATE INDEX "audit_logs_actor_id_is_deleted_idx" ON "audit_logs"("actor_id", "is_deleted");

-- CreateIndex
CREATE INDEX "audit_logs_entity_type_entity_id_is_deleted_idx" ON "audit_logs"("entity_type", "entity_id", "is_deleted");

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at");

-- CreateIndex
CREATE INDEX "delivery_outboxes_status_is_deleted_idx" ON "delivery_outboxes"("status", "is_deleted");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "districts" ADD CONSTRAINT "districts_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "states"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cities" ADD CONSTRAINT "cities_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "villages" ADD CONSTRAINT "villages_district_id_fkey" FOREIGN KEY ("district_id") REFERENCES "districts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "areas" ADD CONSTRAINT "areas_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "areas" ADD CONSTRAINT "areas_village_id_fkey" FOREIGN KEY ("village_id") REFERENCES "villages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feeders" ADD CONSTRAINT "feeders_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feeder_areas" ADD CONSTRAINT "feeder_areas_feeder_id_fkey" FOREIGN KEY ("feeder_id") REFERENCES "feeders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feeder_areas" ADD CONSTRAINT "feeder_areas_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_area_assignments" ADD CONSTRAINT "employee_area_assignments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_area_assignments" ADD CONSTRAINT "employee_area_assignments_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_area_assignments" ADD CONSTRAINT "employee_area_assignments_feeder_id_fkey" FOREIGN KEY ("feeder_id") REFERENCES "feeders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_area_assignments" ADD CONSTRAINT "employee_area_assignments_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outages" ADD CONSTRAINT "outages_department_id_fkey" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outages" ADD CONSTRAINT "outages_feeder_id_fkey" FOREIGN KEY ("feeder_id") REFERENCES "feeders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outage_affected_areas" ADD CONSTRAINT "outage_affected_areas_outage_id_fkey" FOREIGN KEY ("outage_id") REFERENCES "outages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outage_affected_areas" ADD CONSTRAINT "outage_affected_areas_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outage_affected_areas" ADD CONSTRAINT "outage_affected_areas_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outage_affected_areas" ADD CONSTRAINT "outage_affected_areas_village_id_fkey" FOREIGN KEY ("village_id") REFERENCES "villages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outage_updates" ADD CONSTRAINT "outage_updates_outage_id_fkey" FOREIGN KEY ("outage_id") REFERENCES "outages"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_area_subscriptions" ADD CONSTRAINT "user_area_subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_area_subscriptions" ADD CONSTRAINT "user_area_subscriptions_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "areas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
