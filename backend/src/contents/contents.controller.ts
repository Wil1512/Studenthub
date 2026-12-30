import { Controller, Get, Post, Body, Patch, Param, UsePipes, UseGuards, ValidationPipe } from '@nestjs/common';
import { ContentsService } from './contents.service.js';
import { CreateContentDto } from './dto/create-content.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { SupabaseAuthGuard } from '../Authentification/supabase-auth.guard.js';

@Controller('contents')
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

  @Get('public')
  findPublic() {
    return this.contentsService.findPublic();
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
  @UseGuards(SupabaseAuthGuard)
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  updateStatus(
    @Param('id') id: string, 
    @Body() updateStatusDto: UpdateStatusDto
  ) {
    return this.contentsService.updateStatus(id, updateStatusDto);
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  update(@Param('id') id: string, @Body() updateData: Record<string, any>) {
    return this.contentsService.update(id, updateData);
  }

  
}
