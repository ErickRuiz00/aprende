import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export const Recortar = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
export const Obligatorio = (mensaje: string): PropertyDecorator => (objetivo, propiedad) => {
  IsString({ message: mensaje })(objetivo, propiedad);
  IsNotEmpty({ message: mensaje })(objetivo, propiedad);
};
