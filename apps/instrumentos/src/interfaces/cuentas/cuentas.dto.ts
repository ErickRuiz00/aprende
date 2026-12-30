import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';

const Recortar = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
const Obligatorio = (mensaje: string): PropertyDecorator => (objetivo, propiedad) => {
  IsString({ message: mensaje })(objetivo, propiedad);
  IsNotEmpty({ message: mensaje })(objetivo, propiedad);
};
const EsCorreo = (): PropertyDecorator => (objetivo, propiedad) => {
  Recortar()(objetivo, propiedad);
  Obligatorio('El correo es obligatorio.')(objetivo, propiedad);
  IsEmail({}, { message: 'El correo no es válido.' })(objetivo, propiedad);
};

export class RegistroDto {
  @ApiProperty() @Recortar() @Obligatorio('El nombre es obligatorio.')
  @MaxLength(200, { message: 'El nombre es demasiado largo.' })
  nombre!: string;

  @ApiPropertyOptional() @Recortar() @IsOptional() @IsString({ message: 'La institución no es válida.' })
  @MaxLength(200, { message: 'La institución es demasiado larga.' })
  institucion?: string;

  @ApiProperty() @EsCorreo()
  correo!: string;

  @ApiProperty({ description: 'Mínimo 8 caracteres, con una mayúscula, una minúscula y un número' })
  @Obligatorio('La contraseña es obligatoria.')
  contrasena!: string;

  @ApiProperty() @Obligatorio('La confirmación de la contraseña es obligatoria.')
  confirmacion!: string;
}

export class CodigoDto {
  @ApiProperty({ description: 'Código incluido en el enlace del correo' }) @Obligatorio('El enlace no es válido.')
  codigo!: string;
}

export class InicioDeSesionDto {
  @ApiProperty() @EsCorreo()
  correo!: string;

  @ApiProperty() @Obligatorio('La contraseña es obligatoria.')
  contrasena!: string;
}

export class RecuperacionDto {
  @ApiProperty() @EsCorreo()
  correo!: string;
}

export class RestablecimientoDto extends CodigoDto {
  @ApiProperty() @Obligatorio('La contraseña es obligatoria.')
  contrasena!: string;

  @ApiProperty() @Obligatorio('La confirmación de la contraseña es obligatoria.')
  confirmacion!: string;
}

export class CambioDeContrasenaDto {
  @ApiProperty() @Obligatorio('La contraseña actual es obligatoria.')
  actual!: string;

  @ApiProperty() @Obligatorio('La nueva contraseña es obligatoria.')
  contrasena!: string;

  @ApiProperty() @Obligatorio('La confirmación de la contraseña es obligatoria.')
  confirmacion!: string;
}

export class EdicionDePerfilDto {
  @ApiPropertyOptional() @ValidateIf((_, valor) => valor !== undefined) @Recortar() @Obligatorio('El nombre es obligatorio.')
  @MaxLength(200, { message: 'El nombre es demasiado largo.' })
  nombre?: string;

  @ApiPropertyOptional({ description: 'Vacía para quitarla' })
  @ValidateIf((_, valor) => valor !== undefined) @Recortar() @IsString({ message: 'La institución no es válida.' })
  @MaxLength(200, { message: 'La institución es demasiado larga.' })
  institucion?: string;
}

export class CorreoVerificadoDto {
  @ApiProperty()
  correo!: string;
}

export class SesionDto {
  @ApiProperty({ description: 'Token RS256 con vigencia de 4 horas' })
  token!: string;
}

export class PerfilDto {
  @ApiProperty()
  correo!: string;
  @ApiProperty()
  nombre!: string;
  @ApiProperty({ type: String, nullable: true })
  institucion!: string | null;
}
