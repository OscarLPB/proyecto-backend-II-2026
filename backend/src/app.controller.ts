import { Controller, Get, NotFoundException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { hostname } from 'os';

@ApiTags('Estado')
@Controller()
export class AppController {
  @Get('health')
  health() {
    return {
      status: 'ok',
      service: 'katustyle-backend',
      pod: hostname(),
    };
  }

  @Get('crash')
  crash() {
    if (process.env.DEMO !== 'true') {
      throw new NotFoundException();
    }
    setTimeout(() => process.exit(1), 100);
    return { message: `Apagando ${hostname()}` };
  }
}
