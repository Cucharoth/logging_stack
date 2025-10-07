import { Controller, Get, Inject, Logger, Param } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ORDER_SERVICE } from 'src/config/service.config';

@Controller('orders')
export class OrderController {
    constructor(
        @Inject(ORDER_SERVICE)
        private readonly client: ClientProxy,
    ) {}

    @Get(':id')
    getOrder(@Param('id') id: string) {
        Logger.log(`API Gateway: Fetching order with id ${id}`);
        return this.client.send({ cmd: 'getOrder' }, { id });
    }
}
