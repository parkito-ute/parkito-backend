import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ParqueaderosService } from './parqueaderos.service';
import { CreateParqueaderoDto } from './dto/create-parqueadero.dto';
import { UpdateParqueaderoDto } from './dto/update-parqueadero.dto';

@Controller('parqueaderos')
export class ParqueaderosController {
  constructor(private readonly parqueaderosService: ParqueaderosService) {}

  @Post()
  create(@Body() dto: CreateParqueaderoDto) {
    return this.parqueaderosService.create(dto);
  }

  @Get()
  findAll(@Query('sector') sector?: string) {
    return this.parqueaderosService.findAll(sector);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.parqueaderosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateParqueaderoDto) {
    return this.parqueaderosService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.parqueaderosService.remove(id);
  }
}
