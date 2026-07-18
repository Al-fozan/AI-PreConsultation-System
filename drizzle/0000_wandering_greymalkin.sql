CREATE TABLE "admins" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "admins_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"name_ar" varchar(255) NOT NULL,
	"specialty" varchar(100) NOT NULL,
	"specialty_ar" varchar(100) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "doctors_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"doctor_id" integer NOT NULL,
	"patient_name" varchar(255) NOT NULL,
	"national_id" varchar(20) NOT NULL,
	"age" integer NOT NULL,
	"gender" varchar(10) NOT NULL,
	"chronic_diseases" jsonb DEFAULT '[]'::jsonb,
	"symptoms" text NOT NULL,
	"ai_analysis" text,
	"ai_analysis_ar" text,
	"status" varchar(20) DEFAULT 'new',
	"created_at" timestamp DEFAULT now()
);
