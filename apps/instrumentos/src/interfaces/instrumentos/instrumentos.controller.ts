import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiForbiddenResponse, ApiNoContentResponse,
  ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Instrumentos } from '../../aplicacion/instrumentos/instrumentos.js';
import type { ResumenDeInstrumento } from '../../aplicacion/instrumentos/puertos.js';
import { type Instrumento, pendientes, recomendaciones } from '../../dominio/instrumentos/instrumento.js';
import { huecos } from '../../dominio/instrumentos/pregunta.js';
import { InvestigadorId, SesionGuard } from '../cuentas/sesion.guard.js';
import {
  CreacionDeInstrumentoDto, EdicionDeInstrumentoDto, InstrumentoDto, PosicionDto, PreguntaEnviadaDto, ResumenDeInstrumentoDto,
} from './instrumentos.dto.js';

const Id = () => Param('id', new ParseUUIDPipe({ exceptionFactory: () => new NotFoundException('El instrumento no existe.') }));
const PreguntaId = () => Param('preguntaId', new ParseUUIDPipe({ exceptionFactory: () => new NotFoundException('La pregunta no existe.') }));

function aDto(instrumento: Instrumento): InstrumentoDto {
  const { duenoId: _, preguntas, ...datos } = instrumento;
  return {
    ...datos,
    preguntas: preguntas.map((p) => ({ ...p, avisos: p.tipo === 'PorRangos' ? huecos(p.rangos) : [] })),
    pendientes: pendientes(instrumento),
    avisos: recomendaciones(instrumento),
  };
}

@ApiTags('Instrumentos')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Sin sesión' })
@UseGuards(SesionGuard)
@Controller('instrumentos')
export class InstrumentosController {
  constructor(private readonly instrumentos: Instrumentos) {}

  @Get()
  @ApiOperation({ summary: 'Listar mis instrumentos, del más reciente al más antiguo (HU08)' })
  @ApiOkResponse({ type: [ResumenDeInstrumentoDto] })
  listar(@InvestigadorId() actorId: string): Promise<ResumenDeInstrumento[]> {
    return this.instrumentos.listar(actorId);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un instrumento en Borrador (HU09)' })
  @ApiCreatedResponse({ type: InstrumentoDto })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  async crear(@InvestigadorId() actorId: string, @Body() datos: CreacionDeInstrumentoDto): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.crear(actorId, datos));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un instrumento con sus preguntas' })
  @ApiOkResponse({ type: InstrumentoDto })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  async consultar(@InvestigadorId() actorId: string, @Id() id: string): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.consultar(id, actorId));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Editar los datos de un instrumento en Borrador' })
  @ApiOkResponse({ type: InstrumentoDto })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'No está en Borrador' })
  async editar(@InvestigadorId() actorId: string, @Id() id: string, @Body() cambios: EdicionDeInstrumentoDto): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.editarDatos(id, actorId, cambios));
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Descartar un instrumento no publicado. Es irreversible (HU14)' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'Está publicado' })
  descartar(@InvestigadorId() actorId: string, @Id() id: string): Promise<void> {
    return this.instrumentos.descartar(id, actorId);
  }

  @Post(':id/preguntas')
  @ApiOperation({ summary: 'Agregar una pregunta al final (HU10, HU11 y HU12)' })
  @ApiCreatedResponse({ type: InstrumentoDto })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'No está en Borrador' })
  async agregarPregunta(@InvestigadorId() actorId: string, @Id() id: string, @Body() datos: PreguntaEnviadaDto): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.agregarPregunta(id, actorId, datos));
  }

  @Put(':id/preguntas/:preguntaId')
  @ApiOperation({ summary: 'Editar una pregunta (HU13)' })
  @ApiOkResponse({ type: InstrumentoDto })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'No está en Borrador' })
  async editarPregunta(
    @InvestigadorId() actorId: string, @Id() id: string, @PreguntaId() preguntaId: string, @Body() datos: PreguntaEnviadaDto,
  ): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.editarPregunta(id, actorId, preguntaId, datos));
  }

  @Delete(':id/preguntas/:preguntaId')
  @ApiOperation({ summary: 'Eliminar una pregunta (HU13)' })
  @ApiOkResponse({ type: InstrumentoDto })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'No está en Borrador' })
  async eliminarPregunta(@InvestigadorId() actorId: string, @Id() id: string, @PreguntaId() preguntaId: string): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.eliminarPregunta(id, actorId, preguntaId));
  }

  @Post(':id/preguntas/:preguntaId/duplicados')
  @ApiOperation({ summary: 'Duplicar una pregunta. La copia queda justo después (HU13)' })
  @ApiCreatedResponse({ type: InstrumentoDto })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'No está en Borrador' })
  async duplicarPregunta(@InvestigadorId() actorId: string, @Id() id: string, @PreguntaId() preguntaId: string): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.duplicarPregunta(id, actorId, preguntaId));
  }

  @Put(':id/preguntas/:preguntaId/posicion')
  @ApiOperation({ summary: 'Reordenar una pregunta (HU13)' })
  @ApiOkResponse({ type: InstrumentoDto })
  @ApiBadRequestResponse({ description: 'Posición inválida' })
  @ApiForbiddenResponse({ description: 'No es el dueño' })
  @ApiNotFoundResponse({ description: 'No existe' })
  @ApiConflictResponse({ description: 'No está en Borrador' })
  async moverPregunta(
    @InvestigadorId() actorId: string, @Id() id: string, @PreguntaId() preguntaId: string, @Body() { posicion }: PosicionDto,
  ): Promise<InstrumentoDto> {
    return aDto(await this.instrumentos.moverPregunta(id, actorId, preguntaId, posicion));
  }
}
