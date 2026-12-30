import {
  type CanActivate, createParamDecorator, type ExecutionContext, Inject, Injectable, UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import type { Sesiones } from '../../aplicacion/cuentas/puertos.js';

export const SESIONES = Symbol('SESIONES');
type ConSesion = Request & { investigadorId?: string };

/** Exige un token de sesión válido en la cabecera Authorization. */
@Injectable()
export class SesionGuard implements CanActivate {
  constructor(@Inject(SESIONES) private readonly sesiones: Sesiones) {}

  async canActivate(contexto: ExecutionContext) {
    const solicitud = contexto.switchToHttp().getRequest<ConSesion>();
    const [tipo, token] = (solicitud.headers.authorization ?? '').split(' ');
    solicitud.investigadorId = tipo === 'Bearer' && token ? await this.sesiones.leer(token) : undefined;
    if (!solicitud.investigadorId) throw new UnauthorizedException('Inicia sesión para continuar.');
    return true;
  }
}

/** Identificador del investigador con sesión. Requiere SesionGuard. */
export const InvestigadorId = createParamDecorator(
  (_: unknown, contexto: ExecutionContext) => contexto.switchToHttp().getRequest<ConSesion>().investigadorId!,
);
