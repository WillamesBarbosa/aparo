import {
  Body,
  Controller,
  HttpCode,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from 'src/users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { BarbershopsService } from '../barbershops/barbershops.service';
import { Throttle } from '@nestjs/throttler';
import { RefreshTokenDto } from './dto/refresh-token.dto';

interface AuthenticatedRequest extends Request {
  user: {
    id: string;
    email: string;
    name: string;
  };
}
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly barbershopsService: BarbershopsService,
  ) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const user = await this.usersService.create(dto);

    const barbershop = await this.barbershopsService.create(user.id, {
      name: dto.barbershopName,
      phone: dto.barbershopPhone,
    });
    const tokens = await this.authService.login(user.id, user.email);
    return { user, barbershop, tokens };
  }

  @Post('refresh')
  @HttpCode(200)
  async refresh(@Body() body: { refreshToken: string }) {
    const response = await this.authService.refresh(body.refreshToken);

    return response;
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Body() dto: RefreshTokenDto) {
    await this.authService.logout(dto.refreshToken);
  }

  @Throttle({ login: { ttl: 60000, limit: 10 } })
  @Post('login')
  @UseGuards(LocalAuthGuard)
  login(@Request() req: AuthenticatedRequest) {
    return this.authService.login(req.user.id, req.user.email);
  }
}
