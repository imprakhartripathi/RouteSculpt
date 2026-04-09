import type { NextFunction, Request, RequestHandler, Response } from "express";

import type {
  ControllerMetadata,
  ExpressMethodRegistrar,
  ParameterDefinition,
  ParameterResolver,
  ParameterResolverContext,
  ParameterResolverMap,
  RouteDefinition
} from "../types/route-definition";

type RouteHandler = (...args: unknown[]) => unknown;

const normalizePathSegment = (segment: string): string => {
  if (!segment) {
    return "/";
  }

  const withLeadingSlash = segment.startsWith("/") ? segment : `/${segment}`;
  return withLeadingSlash === "/" ? "/" : withLeadingSlash.replace(/\/+$/, "");
};

const joinPaths = (prefix: string, path: string): string => {
  const normalizedPrefix = normalizePathSegment(prefix);
  const normalizedPath = normalizePathSegment(path);

  if (normalizedPath === "/") {
    return normalizedPrefix;
  }

  if (normalizedPrefix === "/") {
    return normalizedPath;
  }

  return `${normalizedPrefix}${normalizedPath}`;
};

const defaultParameterResolvers: Record<
  ParameterDefinition["source"],
  ParameterResolver
> = {
  body: ({ req, parameter }) =>
    parameter.key === undefined
      ? req.body
      : (req.body as Record<string, unknown>)?.[parameter.key],
  param: ({ req, parameter }) =>
    parameter.key === undefined
      ? req.params
      : (req.params as Record<string, unknown>)?.[parameter.key],
  query: ({ req, parameter }) =>
    parameter.key === undefined
      ? req.query
      : (req.query as Record<string, unknown>)?.[parameter.key]
};

const resolveParameterValue = async (
  parameter: ParameterDefinition,
  req: Request,
  res: Response,
  next: NextFunction,
  parameterResolvers?: ParameterResolverMap
): Promise<unknown> => {
  const resolver =
    parameterResolvers?.[parameter.source] ??
    defaultParameterResolvers[parameter.source];

  return resolver({
    parameter,
    req,
    res,
    next
  } satisfies ParameterResolverContext);
};

const buildHandlerArgs = async (
  route: RouteDefinition,
  handler: RouteHandler,
  req: Request,
  res: Response,
  next: NextFunction,
  parameterResolvers?: ParameterResolverMap
): Promise<unknown[]> => {
  const highestDecoratedIndex = route.parameters.reduce(
    (max, parameter) => Math.max(max, parameter.index),
    -1
  );

  const argCount = Math.max(handler.length, highestDecoratedIndex + 1);
  const args: unknown[] = Array.from({ length: argCount }, (_, index) => {
    if (index === 0) {
      return req;
    }

    if (index === 1) {
      return res;
    }

    if (index === 2) {
      return next;
    }

    return undefined;
  });

  for (const parameter of route.parameters) {
    args[parameter.index] = await resolveParameterValue(
      parameter,
      req,
      res,
      next,
      parameterResolvers
    );
  }

  return args;
};

const createRouteHandler = (
  instance: object,
  route: RouteDefinition,
  parameterResolvers?: ParameterResolverMap
): RequestHandler => {
  const handler = (instance as Record<string, unknown>)[route.propertyKey];

  if (typeof handler !== "function") {
    throw new TypeError(
      `Route handler "${route.propertyKey}" is not a function on controller instance.`
    );
  }

  return (req, res, next) => {
    void Promise.resolve()
      .then(async () => {
        const args = await buildHandlerArgs(
          route,
          handler as RouteHandler,
          req,
          res,
          next,
          parameterResolvers
        );

        return (handler as RouteHandler).apply(instance, args);
      })
      .then((result) => {
        if (result !== undefined && !res.headersSent) {
          res.json(result);
        }
      })
      .catch(next);
  };
};

export const registerControllerRoutes = (
  app: Record<string, unknown>,
  controllerMetadata: ControllerMetadata,
  controllerInstance: object,
  parameterResolvers?: ParameterResolverMap
): void => {
  for (const route of controllerMetadata.routes) {
    const registrar = app[route.method] as ExpressMethodRegistrar | undefined;

    if (!registrar) {
      throw new TypeError(
        `Express app does not support "${route.method.toUpperCase()}" method.`
      );
    }

    const fullPath = joinPaths(controllerMetadata.prefix, route.path);
    const middlewares: RequestHandler[] = [
      ...controllerMetadata.middlewares,
      ...route.middlewares
    ];

    registrar.call(
      app,
      fullPath,
      ...middlewares,
      createRouteHandler(controllerInstance, route, parameterResolvers)
    );
  }
};
