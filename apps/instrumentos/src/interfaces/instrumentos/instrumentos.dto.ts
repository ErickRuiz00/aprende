import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Allow, ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsString, MaxLength, ValidateIf, ValidateNested } from 'class-validator';
import { ESTADOS, type Estado } from '../../dominio/instrumentos/instrumento.js';
import type { TipoDePregunta } from '../../dominio/instrumentos/pregunta.js';
import { Obligatorio, Recortar } from '../validacion.js';

const TIPOS: TipoDePregunta[] = ['OpcionMultiple', 'PorRangos', 'Abierta'];
const enviado = (_: unknown, valor: unknown) => valor !== undefined;

const Texto = (nombre: string, maximo: number): PropertyDecorator => (objetivo, propiedad) => {
  IsString({ message: `${nombre}: escribe un texto.` })(objetivo, propiedad);
  MaxLength(maximo, { message: `${nombre}: máximo ${maximo} caracteres.` })(objetivo, propiedad);
};
/** Texto que puede omitirse; vacío, quita el dato. */
const TextoOpcional = (nombre: string): PropertyDecorator => (objetivo, propiedad) => {
  ValidateIf(enviado)(objetivo, propiedad);
  Texto(nombre, 5000)(objetivo, propiedad);
};

class DatosOpcionalesDto {
  @ApiPropertyOptional() @TextoOpcional('Descripción')
  descripcion?: string;

  @ApiPropertyOptional({ description: 'Texto que lee el participante antes de contestar' }) @TextoOpcional('Instrucciones')
  instrucciones?: string;

  @ApiPropertyOptional({ description: 'Qué mide el instrumento' }) @TextoOpcional('Constructo')
  constructo?: string;

  @ApiPropertyOptional() @TextoOpcional('Población objetivo')
  poblacionObjetivo?: string;

  @ApiPropertyOptional() @TextoOpcional('Uso previsto')
  usoPrevisto?: string;

  @ApiPropertyOptional() @TextoOpcional('Limitaciones')
  limitaciones?: string;
}

export class CreacionDeInstrumentoDto extends DatosOpcionalesDto {
  @ApiProperty() @Recortar() @Obligatorio('El título es obligatorio.') @Texto('Título', 200)
  titulo!: string;
}

export class EdicionDeInstrumentoDto extends DatosOpcionalesDto {
  @ApiPropertyOptional() @ValidateIf(enviado) @Recortar() @Obligatorio('El título es obligatorio.') @Texto('Título', 200)
  titulo?: string;
}

class OpcionEnviadaDto {
  @ApiProperty() @Texto('Texto', 500)
  texto!: string;

  /** El dominio lo valida, para indicar en qué opción está el error. */
  @ApiProperty({ type: 'integer', description: 'Único dentro de la pregunta' }) @Allow()
  valor!: unknown;
}

class RangoEnviadoDto {
  @ApiProperty() @Texto('Etiqueta', 500)
  etiqueta!: string;

  @ApiProperty({ type: 'integer', nullable: true, description: 'Incluido en el rango; nulo si es un extremo abierto' }) @Allow()
  inferior: unknown = null;

  @ApiProperty({ type: 'integer', nullable: true, description: 'Incluido en el rango; nulo si es un extremo abierto' }) @Allow()
  superior: unknown = null;
}

const Lista = (tipo: new () => object): PropertyDecorator => (objetivo, propiedad) => {
  ValidateIf(enviado)(objetivo, propiedad);
  IsArray({ message: 'Envía una lista.' })(objetivo, propiedad);
  ArrayMaxSize(100, { message: 'Una pregunta admite máximo 100 elementos.' })(objetivo, propiedad);
  ValidateNested({ each: true })(objetivo, propiedad);
  Type(() => tipo)(objetivo, propiedad);
};

export class PreguntaEnviadaDto {
  @ApiProperty({ enum: TIPOS }) @IsIn(TIPOS, { message: 'El tipo de pregunta no es válido.' })
  tipo!: TipoDePregunta;

  @ApiProperty() @Texto('Enunciado', 2000)
  enunciado!: string;

  @ApiProperty() @IsBoolean({ message: 'Indica si la pregunta es obligatoria.' })
  obligatoria!: boolean;

  @ApiPropertyOptional({ type: [OpcionEnviadaDto], description: 'Solo en opción múltiple' }) @Lista(OpcionEnviadaDto)
  opciones?: OpcionEnviadaDto[];

  @ApiPropertyOptional({ type: [RangoEnviadoDto], description: 'Solo en preguntas por rangos' }) @Lista(RangoEnviadoDto)
  rangos?: RangoEnviadoDto[];
}

export class PosicionDto {
  @ApiProperty({ type: 'integer', minimum: 1 }) @IsInt({ message: 'La posición no es válida.' })
  posicion!: number;
}

export class ResumenDeInstrumentoDto {
  @ApiProperty() id!: string;
  @ApiProperty() titulo!: string;
  @ApiProperty({ enum: ESTADOS }) estado!: Estado;
  @ApiProperty() totalPreguntas!: number;
  @ApiProperty({ description: 'Fecha del último cambio' }) fechaEdicion!: Date;
}

class OpcionDto {
  @ApiProperty() id!: string;
  @ApiProperty() texto!: string;
  @ApiProperty() valor!: number;
}

class RangoDto {
  @ApiProperty() id!: string;
  @ApiProperty() etiqueta!: string;
  @ApiProperty({ type: Number, nullable: true }) inferior!: number | null;
  @ApiProperty({ type: Number, nullable: true }) superior!: number | null;
}

class PreguntaDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: TIPOS }) tipo!: TipoDePregunta;
  @ApiProperty() enunciado!: string;
  @ApiProperty() obligatoria!: boolean;
  @ApiPropertyOptional({ type: [OpcionDto] }) opciones?: OpcionDto[];
  @ApiPropertyOptional({ type: [RangoDto] }) rangos?: RangoDto[];
  @ApiProperty({ type: [String], description: 'Advertencias que no impiden guardar' }) avisos!: string[];
}

export class InstrumentoDto {
  @ApiProperty() id!: string;
  @ApiProperty() titulo!: string;
  @ApiProperty({ type: String, nullable: true }) descripcion!: string | null;
  @ApiProperty({ type: String, nullable: true }) instrucciones!: string | null;
  @ApiProperty({ type: String, nullable: true }) constructo!: string | null;
  @ApiProperty({ type: String, nullable: true }) poblacionObjetivo!: string | null;
  @ApiProperty({ type: String, nullable: true }) usoPrevisto!: string | null;
  @ApiProperty({ type: String, nullable: true }) limitaciones!: string | null;
  @ApiProperty({ enum: ESTADOS }) estado!: Estado;
  @ApiProperty() fechaCreacion!: Date;
  @ApiProperty({ type: [PreguntaDto], description: 'En orden' }) preguntas!: PreguntaDto[];
  @ApiProperty({ type: [String], description: 'Lo que impide enviarlo a revisión' }) pendientes!: string[];
  @ApiProperty({ type: [String], description: 'Recomendaciones que no impiden enviarlo a revisión' }) avisos!: string[];
}
