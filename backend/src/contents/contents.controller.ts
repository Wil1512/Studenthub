import { Controller, Get, Post, Body, Patch, Param, UsePipes, ValidationPipe } from '@nestjs/common';
import { ContentsService } from './contents.service.js';
import { CreateContentDto } from './dto/create-content.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';

@Controller('admin/contents')
export class ContentsController {
  constructor(private readonly contentsService: ContentsService) {}

  @Get('dashboard-stats')
  getDashboardStats() {
    return this.contentsService.getDashboardStats();
  }

  @Get()
  findAll() {
    return this.contentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.contentsService.findOne(id);
  }

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  create(@Body() createContentDto: CreateContentDto) {
    return this.contentsService.create(createContentDto);
  }

  @Patch(':id/status')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  updateStatus(@Param('id') id: string, @Body() updateStatusDto: UpdateStatusDto) {
    return this.contentsService.updateStatus(id, updateStatusDto);
  }
}