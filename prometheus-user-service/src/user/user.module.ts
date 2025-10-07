import { Module } from '@nestjs/common';
import {
    makeCounterProvider,
    PrometheusModule,
} from '@willsoto/nestjs-prometheus';
import { UserController } from './user.controller';
import { UserService } from './user.service';

@Module({
    imports: [
        PrometheusModule.register({
            // Configuration options for the Prometheus module
            path: '/metrics', // The endpoint where metrics will be exposed
        }),
    ],
    controllers: [UserController],
    providers: [
        UserService,
        makeCounterProvider({
            name: 'user_service_requests_total',
            help: 'Total number of requests to the User Service',
        }),
    ],
})
export class UserModule {}
