CREATE EXTENSION IF NOT EXISTS btree_gist;--> statement-breakpoint
CREATE TYPE "public"."estado_instrumento" AS ENUM('Borrador', 'EnRevision', 'Aprobado', 'Publicado');--> statement-breakpoint
CREATE TYPE "public"."tipo_pregunta" AS ENUM('OpcionMultiple', 'PorRangos', 'Abierta');--> statement-breakpoint
CREATE TABLE "evento" (
	"id" uuid PRIMARY KEY NOT NULL,
	"instrumento_id" uuid NOT NULL,
	"tipo" varchar NOT NULL,
	"actor_id" uuid NOT NULL,
	"fecha" timestamp with time zone NOT NULL,
	"datos" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "instrumento" (
	"id" uuid PRIMARY KEY NOT NULL,
	"dueno_id" uuid NOT NULL,
	"titulo" varchar NOT NULL,
	"descripcion" text,
	"instrucciones" text,
	"constructo" text,
	"poblacion_objetivo" text,
	"uso_previsto" text,
	"limitaciones" text,
	"estado" "estado_instrumento" NOT NULL,
	"fecha_creacion" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opcion" (
	"id" uuid PRIMARY KEY NOT NULL,
	"pregunta_id" uuid NOT NULL,
	"texto" varchar NOT NULL,
	"valor" integer NOT NULL,
	"posicion" integer NOT NULL,
	CONSTRAINT "opcion_pregunta_id_valor_unique" UNIQUE("pregunta_id","valor")
);
--> statement-breakpoint
CREATE TABLE "pregunta" (
	"id" uuid PRIMARY KEY NOT NULL,
	"instrumento_id" uuid NOT NULL,
	"tipo" "tipo_pregunta" NOT NULL,
	"enunciado" text NOT NULL,
	"obligatoria" boolean NOT NULL,
	"posicion" integer NOT NULL,
	CONSTRAINT "pregunta_instrumento_id_posicion_unique" UNIQUE("instrumento_id","posicion") DEFERRABLE INITIALLY DEFERRED
);
--> statement-breakpoint
CREATE TABLE "rango" (
	"id" uuid PRIMARY KEY NOT NULL,
	"pregunta_id" uuid NOT NULL,
	"etiqueta" varchar NOT NULL,
	"intervalo" "numrange" NOT NULL,
	CONSTRAINT "rango_sin_traslape" EXCLUDE USING gist ("pregunta_id" WITH =, "intervalo" WITH &&)
);
--> statement-breakpoint
ALTER TABLE "evento" ADD CONSTRAINT "evento_actor_id_investigador_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."investigador"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "instrumento" ADD CONSTRAINT "instrumento_dueno_id_investigador_id_fk" FOREIGN KEY ("dueno_id") REFERENCES "public"."investigador"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opcion" ADD CONSTRAINT "opcion_pregunta_id_pregunta_id_fk" FOREIGN KEY ("pregunta_id") REFERENCES "public"."pregunta"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pregunta" ADD CONSTRAINT "pregunta_instrumento_id_instrumento_id_fk" FOREIGN KEY ("instrumento_id") REFERENCES "public"."instrumento"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rango" ADD CONSTRAINT "rango_pregunta_id_pregunta_id_fk" FOREIGN KEY ("pregunta_id") REFERENCES "public"."pregunta"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "evento_instrumento_id_fecha_index" ON "evento" USING btree ("instrumento_id","fecha");--> statement-breakpoint
CREATE INDEX "instrumento_dueno_id_index" ON "instrumento" USING btree ("dueno_id");--> statement-breakpoint
CREATE FUNCTION "impedir_cambio_de_evento"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	RAISE EXCEPTION 'El registro de eventos no se edita ni se borra';
END $$;--> statement-breakpoint
CREATE TRIGGER "evento_inmutable" BEFORE UPDATE OR DELETE ON "evento" FOR EACH ROW EXECUTE FUNCTION "impedir_cambio_de_evento"();
