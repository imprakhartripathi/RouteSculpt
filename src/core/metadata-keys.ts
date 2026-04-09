export const METADATA_KEYS = {
  controllerPrefix: Symbol("routesculpt:controller-prefix"),
  controllerMiddlewares: Symbol("routesculpt:controller-middlewares"),
  methodRoutes: Symbol("routesculpt:method-routes"),
  methodMiddlewares: Symbol("routesculpt:method-middlewares"),
  methodParameters: Symbol("routesculpt:method-parameters")
} as const;
