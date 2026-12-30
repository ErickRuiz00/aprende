import { Body, Controller, Get, HttpCode, Patch, Post, Put, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Cuentas } from '../../aplicacion/cuentas/cuentas.js';
import type { Investigador } from '../../dominio/cuentas/investigador.js';
import {
  CambioDeContrasenaDto, CodigoDto, CorreoVerificadoDto, EdicionDePerfilDto, InicioDeSesionDto, PerfilDto, RecuperacionDto,
  RegistroDto, RestablecimientoDto, SesionDto,
} from './cuentas.dto.js';
import { InvestigadorId, SesionGuard } from './sesion.guard.js';

const aPerfil = ({ correo, nombre, institucion }: Investigador): PerfilDto => ({ correo, nombre, institucion });

@ApiTags('Cuentas')
@ApiBadRequestResponse({ description: 'Datos inválidos' })
@Controller('cuentas')
export class CuentasController {
  constructor(private readonly cuentas: Cuentas) {}

  @Post('registro')
  @ApiOperation({ summary: 'Registrar cuenta. Envía el correo de verificación (HU01)' })
  @ApiCreatedResponse()
  @ApiConflictResponse({ description: 'El correo ya pertenece a una cuenta verificada' })
  registrar(@Body() datos: RegistroDto): Promise<void> {
    return this.cuentas.registrar(datos);
  }

  @Post('verificacion')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verificar el correo con el enlace (HU02)' })
  @ApiOkResponse({ type: CorreoVerificadoDto })
  @ApiNotFoundResponse({ description: 'El enlace expiró, ya se usó o no existe' })
  async verificar(@Body() { codigo }: CodigoDto): Promise<CorreoVerificadoDto> {
    const { correo } = await this.cuentas.verificar(codigo);
    return { correo };
  }

  @Post('iniciar-sesion')
  @HttpCode(200)
  @ApiOperation({ summary: 'Iniciar sesión. Devuelve el token (HU03)' })
  @ApiOkResponse({ type: SesionDto })
  @ApiUnauthorizedResponse({ description: 'Credenciales incorrectas' })
  @ApiForbiddenResponse({ description: 'Falta verificar el correo' })
  async iniciarSesion(@Body() { correo, contrasena }: InicioDeSesionDto): Promise<SesionDto> {
    return { token: await this.cuentas.iniciarSesion(correo, contrasena) };
  }

  @Post('recuperacion')
  @HttpCode(204)
  @ApiOperation({ summary: 'Solicitar el enlace de recuperación. No indica si el correo existe (HU05)' })
  @ApiNoContentResponse()
  solicitarRecuperacion(@Body() { correo }: RecuperacionDto): Promise<void> {
    return this.cuentas.solicitarRecuperacion(correo);
  }

  @Post('recuperacion/restablecimiento')
  @HttpCode(204)
  @ApiOperation({ summary: 'Restablecer la contraseña con el enlace (HU05)' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse({ description: 'El enlace expiró, ya se usó o no existe' })
  restablecerContrasena(@Body() datos: RestablecimientoDto): Promise<void> {
    return this.cuentas.restablecerContrasena(datos.codigo, datos.contrasena, datos.confirmacion);
  }

  @Get('perfil')
  @UseGuards(SesionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar el perfil (HU07)' })
  @ApiOkResponse({ type: PerfilDto })
  @ApiUnauthorizedResponse({ description: 'Sin sesión' })
  async consultarPerfil(@InvestigadorId() id: string): Promise<PerfilDto> {
    return aPerfil(await this.cuentas.consultarPerfil(id));
  }

  @Patch('perfil')
  @UseGuards(SesionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Editar nombre e institución. El correo no se modifica (HU07)' })
  @ApiOkResponse({ type: PerfilDto })
  @ApiUnauthorizedResponse({ description: 'Sin sesión' })
  async editarPerfil(@InvestigadorId() id: string, @Body() cambios: EdicionDePerfilDto): Promise<PerfilDto> {
    return aPerfil(await this.cuentas.editarPerfil(id, cambios));
  }

  @Put('perfil/contrasena')
  @HttpCode(204)
  @UseGuards(SesionGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cambiar la contraseña (HU06)' })
  @ApiNoContentResponse()
  @ApiUnauthorizedResponse({ description: 'Sin sesión' })
  cambiarContrasena(@InvestigadorId() id: string, @Body() datos: CambioDeContrasenaDto): Promise<void> {
    return this.cuentas.cambiarContrasena(id, datos.actual, datos.contrasena, datos.confirmacion);
  }
}
