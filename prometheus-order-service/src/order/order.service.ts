import { Injectable, Logger } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter } from 'prom-client';

@Injectable()
export class OrderService {
  constructor(
    @InjectMetric('order_service_requests_total')
    private readonly ordersRequestsTotal: Counter<string>,
  ) {}

  getOrder(id: string) {
    Logger.log(`Order Service: Returning order with id ${id}`);
    this.ordersRequestsTotal.inc();

    return {
      id,
      status: 'CREATED',
      total: 149.99,
      items: [
        { sku: 'SKU-123', quantity: 1, price: 99.99 },
        { sku: 'SKU-456', quantity: 1, price: 50.0 },
      ],
    };
  }
}
