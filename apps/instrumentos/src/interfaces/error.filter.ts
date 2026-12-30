import {
  type ArgumentsHost, BadRequestException, Catch, ConflictException, ForbiddenException, NotFoundException, UnauthorizedException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { ErrorDeNegocio } from '../dominio/error.js';

const EXCEPCIONES = {
  datos: BadRequestException,
  credenciales: UnauthorizedException,
  permiso: ForbiddenException,
  noExiste: NotFoundException,
  conflicto: ConflictException,
};

/** Traduce los errores del dominio al formato de errores de NestJS. */
@Catch(ErrorDeNegocio)
export class ErrorDeNegocioFilter extends BaseExceptionFilter {
  override catch(error: ErrorDeNegocio, host: ArgumentsHost) {
    super.catch(new EXCEPCIONES[error.tipo](error.detalle), host);
  }
}
