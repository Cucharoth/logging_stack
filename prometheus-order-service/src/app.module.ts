import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as path from 'path';
import { OrderModule } from './order/order.module';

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
        OrderModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
