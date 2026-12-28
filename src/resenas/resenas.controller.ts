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
import { CreateResenaDto } from './dto/create-resena.dto';
import { QueryResenaDto } from './dto/query-resena.dto';
import { UpdateResenaDto } from './dto/update-resena.dto';
import { ResenasService } from './resenas.service';

@Controller('resenas')
export class ResenasController {
  constructor(private readonly resenasService: ResenasService) {}

  @Post()
  create(@Body() dto: CreateResenaDto) {
    return this.resenasService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryResenaDto) {
    return this.resenasService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.resenasService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateResenaDto) {
    return this.resenasService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.resenasService.remove(id);
  }
}
