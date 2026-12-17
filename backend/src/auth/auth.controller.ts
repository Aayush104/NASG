import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { success } from '../common/api-response.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return success(await this.service.login(dto), 'Login successful.');
  }
}
