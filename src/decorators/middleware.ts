import type { RequestHandler } from "express";

import { METADATA_KEYS } from "../core/metadata-keys";

type ClassTarget = abstract new (...args: never[]) => object;
type MiddlewareDecoratorTarget = object | ClassTarget;
type MiddlewareInput = RequestHandler | RequestHandler[];

const flattenMiddlewares = (middlewares: MiddlewareInput[]): RequestHandler[] =>
  middlewares.flatMap((middleware) =>
    Array.isArray(middleware) ? middleware : [middleware]
  );

const appendMethodMiddlewares = (
  target: object,
  propertyKey: string | symbol,
  middlewares: RequestHandler[]
): void => {
  const existing: RequestHandler[] =
    Reflect.getOwnMetadata(METADATA_KEYS.methodMiddlewares, target, propertyKey) ??
    [];

  Reflect.defineMetadata(
    METADATA_KEYS.methodMiddlewares,
    [...existing, ...middlewares],
    target,
    propertyKey
  );
};

const appendControllerMiddlewares = (
  target: ClassTarget,
  middlewares: RequestHandler[]
): void => {
  const existing: RequestHandler[] =
    Reflect.getOwnMetadata(METADATA_KEYS.controllerMiddlewares, target) ?? [];

  Reflect.defineMetadata(
    METADATA_KEYS.controllerMiddlewares,
    [...existing, ...middlewares],
    target
  );
};

export const Use =
  (...middlewares: MiddlewareInput[]): ClassDecorator & MethodDecorator =>
  (
    target: MiddlewareDecoratorTarget,
    propertyKey?: string | symbol
  ): void => {
    const resolvedMiddlewares = flattenMiddlewares(middlewares);

    if (propertyKey === undefined) {
      appendControllerMiddlewares(target as ClassTarget, resolvedMiddlewares);
      return;
    }

    appendMethodMiddlewares(target as object, propertyKey, resolvedMiddlewares);
  };
