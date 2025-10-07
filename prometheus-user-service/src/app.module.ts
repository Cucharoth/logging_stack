import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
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
        UserModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {}
