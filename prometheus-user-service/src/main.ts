import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);

    const tcpHost = configService.get<string>(
        'USER_SERVICE_TCP_BIND_HOST',
        '0.0.0.0',
    );
    const tcpPort = Number(
        configService.get<string>('USER_SERVICE_PORT', '4002'),
    );
    const httpHost = configService.get<string>(
        'USER_SERVICE_HTTP_HOST',
        '0.0.0.0',
    );
    const httpPort = Number(
        configService.get<string>('USER_SERVICE_HTTP_PORT', '4402'),
    );

    app.connectMicroservice<MicroserviceOptions>({
        transport: Transport.TCP,
        options: {
            /**
             * Este es el puerto donde el microservicio escuchará las solicitudes TCP.
             * Esto aplicara solo para la comunicación interna entre microservicios.
             */
            port: tcpPort,
            host: tcpHost,
        },
    });

    await app.startAllMicroservices();
    /**
     * Este es el puerto donde el microservicio expondrá de forma externa las métricas
     * para que Prometheus pueda hacer el scraping.
     */
    await app.listen(httpPort, httpHost);
}
bootstrap();
