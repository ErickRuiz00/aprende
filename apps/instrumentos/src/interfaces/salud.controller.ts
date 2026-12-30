import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty } from '@nestjs/swagger';

class SaludDto {
  @ApiProperty({ example: 'ok' })
  estado!: string;
}

@Controller('salud')
export class SaludController {
  // No consulta la base a propósito: las revisiones de Render mantendrían despierto a Neon.
  @Get()
  @ApiOperation({ summary: 'Indica si el servicio está en marcha' })
  @ApiOkResponse({ type: SaludDto })
  consultar(): SaludDto {
    return { estado: 'ok' };
  }
}
