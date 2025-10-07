import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import {
    makeCounterProvider,
    PrometheusModule,
} from '@willsoto/nestjs-prometheus';

@Module({
    imports: [
        PrometheusModule.register({
            // Configuration options for the Prometheus module
            path: '/metrics', // The endpoint where metrics will be exposed
        }),
    ],
    controllers: [OrderController],
    providers: [
        OrderService,
        makeCounterProvider({
            name: 'order_service_requests_total',
            help: 'Total number of requests to the Order Service',
        }),
    ],
})
export class OrderModule {}
