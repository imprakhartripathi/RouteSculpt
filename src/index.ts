import "reflect-metadata";

export { registerControllers } from "./core/bootstrap";
export { Controller } from "./decorators/controller";
export { Delete, Get, Patch, Post, Put } from "./decorators/methods";
export { Use } from "./decorators/middleware";
export { Body, Param, Query } from "./decorators/params";

export type {
  ControllerClass,
  ControllerMetadata,
  HttpMethod,
  MethodRouteMetadata,
  ParamSource,
  ParameterDefinition,
  ParameterResolver,
  ParameterResolverContext,
  ParameterResolverMap,
  RegisterControllersOptions,
  RouteDefinition
} from "./types/route-definition";
