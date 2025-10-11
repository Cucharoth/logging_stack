# Guía de Logging y Métricas usando Prometheus + Grafana + Loki + Alloy

Este repositorio contiene tres microservicios de ejemplo con NestJS, un API gateway y
archivos de configuración necesarios para el despliegue del sistema. Los pasos
explican cómo conectar métricas (Prometheus), dashboards (Grafana), logs (Loki) y Alloy
para poder ejecutar todo localmente.

![logging_stack](/public/images/logging_stack.png)

![arquitectura](/public/images/arquitectura.png)

## Tecnologías usadas
- [NestJS](https://docs.nestjs.com)
- [Grafana](https://grafana.com/docs/grafana/latest)
- [Prometheus](https://prometheus.io/docs/introduction/overview)
- [Alloy](https://grafana.com/docs/alloy/latest)
- [Loki](https://grafana.com/docs/loki/latest)

## Requisitos previos

-   Docker
-   Docker Compose

# Implementación rápida

Si tan solo quieres ver el sistema funcionar debes asegurarte de copiar el archivo `.env.example` en la raíz del repositorio y nómbralo `.env`

Ejecutas:

```bash
docker compose -f docker-compose-full.yml up --build -d
```

Luego, en tu navegador puedes dirigirte a:

```
http://localhost:34006
```

Credenciales de Grafana por defecto:

-   usuario: admin
-   contraseña: admin

Una vez en Grafana, puedes dirigirte a `Dashboard` y seleccionar DEMO

![dashboard](/public/images/dashboard.png)

listo!, ya puedes realizar peticiones para ver las métricas y logs.

```bash
curl http://localhost:34001/users/7962e2c9-5fa3-4760-ba50-d3bf82fac978
curl http://localhost:34001/orders/e71e7560-c676-4690-91bb-5921fe660b12
```

(opcional) he dejado un archivo k6 para simular peticiones y ver en tiempo real como se comporta el sistema, puedes probarlo teniendo [k6](https://grafana.com/docs/k6/latest/set-up/install-k6) instalado y ejecutando:

> [!WARNING]
> Esta es una prueba de carga por lo que tu sistema puede verse relentizado, recuerda que siempre puedes cancelar la prueba con ctrl+c en la terminal.

```bash
k6 run tests/load-test.js
```

# Implementación detallada

Con el objetivo de instruir al lector se han dejado de lado algunas de las configuraciones base de Grafana como las fuentes de datos y dashboards por defecto.

## 1.- Requisitos previos

-   Docker
-   Docker Compose

## 2.- `.env`

Copia el archivo `.env.example` en la raíz del repositorio y nómbralo `.env`, este contiene las variables que permitirán el despliegue del sistema.

Explicación:

-   Las variables `*_HOST` apuntan a los nombres de host de los contenedores que usan otros
    servicios (coinciden con `container_name` en `docker-compose`).
-   Las variables `*_PORT` son los puertos internos donde los microservicios escuchan (TCP para RPC
    entre microservicios y HTTP para las métricas). `docker-compose` mapea esos puertos a puertos
    del host para permitir pruebas locales.

## 3.- Docker Compose

Desde la raíz del repositorio ejecuta:

```bash
docker compose up --build -d
```

Notas:

-   Compose carga la `.env` raíz (cada servicio tiene `env_file: - ./.env`) por lo que las variables
    son accesibles desde los contenedores y desde la configuración en tiempo de ejecución.
-   Para reconstruir un servicio concreto:

```bash
docker compose build user-service
docker compose up -d user-service
```

## 4.- Configuración de Prometheus

-   Prometheus está configurado en `prometheus-config/prometheus.yml` y el compose lo monta en
    el contenedor de Prometheus. Cada servicio expone métricas en su puerto HTTP (ej. `4402`).
-   Importante: Prometheus hace scraping de nombres de contenedor y puertos internos. Ejemplo:

```
- targets: ["prometheus-demo-user-service:4402"]
```

Si Prometheus está configurado para hacer scraping a `localhost:34003` fallará: dentro del
contenedor `localhost` es el propio contenedor de Prometheus.

## 5.- Instrumentación en NestJS

Tener en cuenta que toda esta configuración ya ha sido realizada en este sistema, sin embargo se detallaran los pasos seguidos con el objetivo de ser replicado.

Instala las librerías en cada servicio que necesite métricas:

```bash
npm i --save @willsoto/nestjs-prometheus prom-client
```

Configuración mínima en el servidor (ya presente en los servicios del repo):

-   Añadir `PrometheusModule.register({ path: '/metrics', defaultLabels: { app: 'service-name' } })`
    en el módulo del servicio.
-   Crear un provider de contador con `makeCounterProvider({ name: 'service_requests_total', help: '...' })`
    y añadirlo a `providers` del módulo.
-   Inyectarlo con `@InjectMetric('service_requests_total') private counter: Counter<string>` y
    llamar a `this.counter.inc()` cuando corresponda.

Red de microservicios y uso de `.env`:

-   Usar `@nestjs/config` y `ConfigModule.forRoot({ isGlobal: true, envFilePath: [...] })` en
    `AppModule` para que cada servicio lea la `.env` raíz tanto dentro como fuera de Docker.
-   Atar los servidores TCP a `0.0.0.0` (por ejemplo `USER_SERVICE_TCP_BIND_HOST=0.0.0.0`) para que
    otros contenedores puedan conectarse. Si enlazas a `127.0.0.1`, las conexiones entre contenedores
    darán `ECONNREFUSED`.

Ejemplo de bootstrap (ya aplicado en el repo):

```typescript
const tcpHost = configService.get("USER_SERVICE_TCP_BIND_HOST", "0.0.0.0");
const tcpPort = Number(configService.get("USER_SERVICE_PORT", "4002"));

app.connectMicroservice({
    transport: Transport.TCP,
    options: { host: tcpHost, port: tcpPort },
});
await app.startAllMicroservices();

const httpPort = Number(configService.get("USER_SERVICE_HTTP_PORT", "4402"));
await app.listen(
    httpPort,
    configService.get("USER_SERVICE_HTTP_HOST", "0.0.0.0")
);
```

## 6.- API Gateway

-   El gateway usa `ClientsModule.registerAsync` y `ConfigService` para crear clients TCP para
    `USER_SERVICE` y `ORDER_SERVICE`. El controlador usa `client.send({ cmd }, payload)`.
-   Ejemplo: `return this.client.send({ cmd: 'findOne' }, { id })` — este mensaje lo maneja
    el microservicio remoto con `@MessagePattern({ cmd: 'findOne' })`.

## 7.- Alloy

Alloy es el encargado de tomar los logs que nuestros servicios crean, en este caso, tomara de forma directa el output de cada contenedor en su red.

Luego enviara esta información a Loki

Archivo de configuración Alloy

```
discovery.docker "flog_scrape" {
	host             = "unix:///var/run/docker.sock"
	refresh_interval = "5s"
}

discovery.relabel "flog_scrape" {
	targets = []

	rule {
		source_labels = ["__meta_docker_container_name"]
		regex         = "/(.*)"
		target_label  = "container"
	}
}

loki.source.docker "flog_scrape" {
	host             = "unix:///var/run/docker.sock"
	targets          = discovery.docker.flog_scrape.targets
	forward_to       = [loki.write.loki.receiver]
	relabel_rules    = discovery.relabel.flog_scrape.rules
	refresh_interval = "5s"
}

// Write to Loki instance
loki.write "loki" {
	endpoint {
		url = string.format(
			"http://%s:%s/loki/api/v1/push",
			coalesce(sys.env("LOKI_HOST"), "loki"),
      coalesce(sys.env("LOKI_PORT"), "3100"),
		)
	}
}
```

## 7.- Loki

Loki sera nuestro intermediario, recibiendo la información que ha recolectando Alloy permitiendo que luego Grafana pueda consultar y desplegar esta información.

## 8.- Grafana

Grafana funcionara como nuestro frontend, capaz de visualizar las métricas y logs que hemos recolectado tanto en Loki y Prometheus

Con el contenedor de Grafana desplegado, utilizando tu navegador puedes dirigirte a:

```
http://localhost:34006
```

Credenciales de Grafana por defecto:

-   usuario: admin
-   contraseña: admin

Veras el panel inicial de Grafana, a continuación debemos establecer las fuentes de datos que utilizara Grafana, dirígete a la sección de `Data source` y añade una nueva fuente de datos.

Primero configuramos Prometheus

-   tipo: `Prometheus`
-   url: `http://prometheus:9090`

Luego Loki

-   tipo: `Loki`
-   url: `http://loki:3100`

![data_source](/public/images/data_source.png)

![add_data_source](/public/images/add_datasource.png)

Guardamos.

Con las fuentes de datos configuradas, puedes dirigirte a `Dashboard` e importar uno de los paneles que he construido para este demo.

![dashboard](/public/images/dashboard.png)

![import_dashboard](/public/images/import_dashboard.png)

Puedes encontrar el archivo necesario en `./grafana/IMPORT-THIS.json`

Tendrás que seleccionar las fuentes de datos disponibles.

![import_form](/public/images/import_form.png)

listo!, ya puedes realizar peticiones para ver las métricas y logs.

```bash
curl http://localhost:34001/users/7962e2c9-5fa3-4760-ba50-d3bf82fac978
curl http://localhost:34001/orders/e71e7560-c676-4690-91bb-5921fe660b12
```

(opcional) he dejado un archivo k6 para simular peticiones y ver en tiempo real como se comporta el sistema, puedes probarlo teniendo [k6](https://grafana.com/docs/k6/latest/set-up/install-k6) instalado y ejecutando:

> [!WARNING]
> Esta es una prueba de carga por lo que tu sistema puede verse relentizado, recuerda que siempre puedes cancelar la prueba con ctrl+c en la terminal.

```bash
k6 run tests/load-test.js
```

---

Por Eduardo Arévalo.
