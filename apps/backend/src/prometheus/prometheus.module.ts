import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { RouteInfo } from '@nestjs/common/interfaces';
import { makeCounterProvider, makeGaugeProvider, PrometheusModule } from "@willsoto/nestjs-prometheus"
import { CustomMetricsMiddleware } from '../matrix/matrix.middleware';

@Module({
  imports: [
    PrometheusModule.register({
      path: '/metrics',
    }),
  ],
  providers: [
    makeCounterProvider({
      name: 'count',
      help: 'metric_help',
      labelNames: ['method', 'origin'] as string[],
    }),
    makeGaugeProvider({
      name: 'gauge',
      help: 'metric_help',
    }),
  ],
})

export class DomainModule implements NestModule {
  public publicRoutes: Array<RouteInfo> = [
    {
      path: `/health`,
      method: RequestMethod.GET,
    },
  ];

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CustomMetricsMiddleware).forRoutes({
      path: '*',
      method: RequestMethod.ALL,
    });
  }
}