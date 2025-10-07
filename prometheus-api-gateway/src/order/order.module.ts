import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ORDER_SERVICE } from 'src/config/service.config';
import { OrderController } from './order.controller';

@Module({
    imports: [
        ClientsModule.registerAsync([
            {
                name: ORDER_SERVICE,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.TCP,
                    options: {
                        host: configService.get<string>(
                            'ORDER_SERVICE_HOST',
                            'prometheus-demo-order-service',
                        ),
                        port: Number(
                            configService.get<string>(
                                'ORDER_SERVICE_PORT',
                                '4003',
                            ),
                        ),
                    },
                }),
            },
        ]),
    ],
    controllers: [OrderController],
})
export class OrderModule {}
