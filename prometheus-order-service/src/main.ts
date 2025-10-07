import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  const tcpHost = configService.get<string>(
    'ORDER_SERVICE_TCP_BIND_HOST',
    '0.0.0.0',
  );
  const tcpPort = Number(
    configService.get<string>('ORDER_SERVICE_PORT', '4003'),
  );
  const httpHost = configService.get<string>(
    'ORDER_SERVICE_HTTP_HOST',
    '0.0.0.0',
  );
  const httpPort = Number(
    configService.get<string>('ORDER_SERVICE_HTTP_PORT', '4403'),
  );

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      port: tcpPort,
      host: tcpHost,
    },
  });

  await app.startAllMicroservices();
  await app.listen(httpPort, httpHost);
}
bootstrap();
