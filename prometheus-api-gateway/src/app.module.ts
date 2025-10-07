import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';
import { UserModule } from './user/user.module';
import { OrderModule } from './order/order.module';
import * as path from 'path';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: [
                path.resolve(__dirname, '..', '..', '..', '.env'),
                path.resolve(__dirname, '..', '..', '.env'),
                path.resolve(__dirname, '..', '.env'),
                '.env',
            ],
        }),
        PrometheusModule.register({
            // Configuration options for the Prometheus module
            path: '/metrics', // The endpoint where metrics will be exposed
            defaultLabels: { app: 'api-gateway' },
        }),

        UserModule,
        OrderModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
