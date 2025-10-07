import { Injectable, Logger } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter } from 'prom-client';

@Injectable()
export class UserService {
    constructor(
        @InjectMetric('user_service_requests_total')
        private readonly usersRequestsTotal: Counter<string>,
    ) {}

    findOne(id) {
        Logger.log(`User Service: Returning user with id ${id}`);
        this.usersRequestsTotal.inc();
        return {
            id: '7962e2c9-5fa3-4760-ba50-d3bf82fac978',
            name: 'Cucharoth',
        };
    }
}
