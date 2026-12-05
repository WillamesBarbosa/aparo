import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Put,
  Request,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard';
import type { AuthenticatedRequest } from 'src/common/types/authenticated-request.interface';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findById(@Request() req: AuthenticatedRequest) {
    return this.usersService.findById(req.user.id);
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  update(
    @Request() req: AuthenticatedRequest,

    @Body() data: { name?: string; email?: string; password?: string },
  ) {
    return this.usersService.update(req.user.id, data);
  }

  @Delete()
  @UseGuards(JwtAuthGuard)
  delete(@Request() req: AuthenticatedRequest) {
    return this.usersService.delete(req.user.id);
  }
}
