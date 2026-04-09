import type { Express } from "express";

import type {
  ControllerClass,
  RegisterControllersOptions
} from "../types/route-definition";

import { registerControllerRoutes } from "./route-registry";
import { scanController } from "./scanner";

const instantiateController = <TInstance>(
  controllerClass: ControllerClass<TInstance>,
  options?: RegisterControllersOptions
): TInstance => {
  if (options?.controllerFactory) {
    return options.controllerFactory(controllerClass);
  }

  return new controllerClass();
};

export const registerControllers = (
  app: Express,
  controllers: ControllerClass[],
  options: RegisterControllersOptions = {}
): void => {
  for (const controllerClass of controllers) {
    const controllerMetadata = scanController(controllerClass);
    const instance = instantiateController(controllerClass, options);

    registerControllerRoutes(
      app as unknown as Record<string, unknown>,
      controllerMetadata,
      instance,
      options.parameterResolvers
    );
  }
};
