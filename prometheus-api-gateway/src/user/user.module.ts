import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { USER_SERVICE } from 'src/config/service.config';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
    imports: [
        ClientsModule.registerAsync([
            {
                name: USER_SERVICE,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => ({
                    transport: Transport.TCP,
                    options: {
                        host: configService.get<string>(
                            'USER_SERVICE_HOST',
                            'prometheus-demo-user-service',
                        ),
                        port: Number(
                            configService.get<string>(
                                'USER_SERVICE_PORT',
                                '4002',
                            ),
                        ),
                    },
                }),
            },
        ]),
    ],
    controllers: [UserController],
    providers: [],
})
export class UserModule {}
