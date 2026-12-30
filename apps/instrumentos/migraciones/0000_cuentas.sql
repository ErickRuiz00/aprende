CREATE TABLE "investigador" (
	"id" uuid PRIMARY KEY NOT NULL,
	"correo" varchar NOT NULL,
	"nombre" varchar NOT NULL,
	"institucion" varchar,
	"contrasena_hash" varchar NOT NULL,
	"esta_verificado" boolean NOT NULL,
	"enlace_verificacion_hash" varchar,
	"enlace_verificacion_expira_en" timestamp with time zone,
	"enlace_recuperacion_hash" varchar,
	"enlace_recuperacion_expira_en" timestamp with time zone,
	CONSTRAINT "investigador_correo_unique" UNIQUE("correo")
);
