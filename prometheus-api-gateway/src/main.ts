import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);
    const host = configService.get<string>('API_GATEWAY_HOST', '0.0.0.0');
    const port = Number(configService.get<string>('API_GATEWAY_PORT', '4001'));

    await app.listen(port, host);
}
bootstrap();
