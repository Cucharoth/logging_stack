import { Controller, Get, Inject, Logger, Param } from '@nestjs/common';
import { USER_SERVICE } from 'src/config/service.config';
import { ClientProxy } from '@nestjs/microservices';

@Controller('users')
export class UserController {
    constructor(
        @Inject(USER_SERVICE)
        private client: ClientProxy,
    ) {}

    @Get(':id')
    findOne(@Param('id') id: string) {
        Logger.log(`API Gateway: Finding user with id ${id}`);
        return this.client.send({ cmd: 'findOne' }, { id });
    }
}
