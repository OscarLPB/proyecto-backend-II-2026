import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { PrendaService } from './prenda.service.js';
import { CreatePrendaDto } from './dto/create-prenda.dto.js';
import { UpdatePrendaDto } from './dto/update-prenda.dto.js';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { TipoRol } from '../rol/entities/rol.entity.js';
import { imageMulterOptions } from '../common/multer.config.js';

@ApiTags('Prendas e Inventario')
@Controller('prenda')
export class PrendaController {
  constructor(private readonly prendaService: PrendaService) {}

  @Get()
  findPublic() {
    return this.prendaService.findPublic();
  }

  @Get('admin')
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  findAllForStaff(@Request() req: any) {
    const esAdmin = req.user?.roles?.includes(TipoRol.ADMIN);
    return this.prendaService.findAllForStaff(Boolean(esAdmin));
  }

  @Post('upload-imagen')
  @Auth([TipoRol.ADMIN])
  @UseInterceptors(FileInterceptor('imagen', imageMulterOptions))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { imagen: { type: 'string', format: 'binary' } },
    },
  })
  uploadImagen(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Debe adjuntar una imagen válida');
    }
    return { imagen: `/uploads/${file.filename}` };
  }

  @Post()
  @Auth([TipoRol.ADMIN])
  create(@Body() dto: CreatePrendaDto) {
    return this.prendaService.create(dto);
  }

  @Patch(':id')
  @Auth([TipoRol.ADMIN])
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePrendaDto) {
    return this.prendaService.update(id, dto);
  }

  @Delete(':id')
  @Auth([TipoRol.ADMIN])
  softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.prendaService.softDelete(id);
  }

  @Patch(':id/restore')
  @Auth([TipoRol.ADMIN])
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.prendaService.restore(id);
  }
}
