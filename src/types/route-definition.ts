import type {
  Express,
  NextFunction,
  Request,
  RequestHandler,
  Response
} from "express";

export type HttpMethod = "get" | "post" | "put" | "delete" | "patch";
export type ParamSource = "body" | "param" | "query";

export interface MethodRouteMetadata {
  method: HttpMethod;
  path: string;
}

export interface ParameterDefinition {
  index: number;
  source: ParamSource;
  key?: string;
}

export interface RouteDefinition extends MethodRouteMetadata {
  propertyKey: string;
  middlewares: RequestHandler[];
  parameters: ParameterDefinition[];
}

export interface ControllerMetadata {
  prefix: string;
  middlewares: RequestHandler[];
  routes: RouteDefinition[];
}

export interface ParameterResolverContext {
  parameter: ParameterDefinition;
  req: Request;
  res: Response;
  next: NextFunction;
}

export type ParameterResolver = (
  context: ParameterResolverContext
) => unknown | Promise<unknown>;

export type ParameterResolverMap = Partial<Record<ParamSource, ParameterResolver>>;

export type ControllerClass<TInstance = object> = new (...args: never[]) => TInstance;

export interface RegisterControllersOptions {
  controllerFactory?: <TInstance>(
    controllerClass: ControllerClass<TInstance>
  ) => TInstance;
  parameterResolvers?: ParameterResolverMap;
}

export type ExpressMethodRegistrar = (
  path: string,
  ...handlers: RequestHandler[]
) => Express;
