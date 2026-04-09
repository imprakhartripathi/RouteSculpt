import { METADATA_KEYS } from "../core/metadata-keys";
import type { ParamSource, ParameterDefinition } from "../types/route-definition";

const appendParameterMetadata = (
  target: object,
  propertyKey: string | symbol,
  definition: ParameterDefinition
): void => {
  const existing: ParameterDefinition[] =
    Reflect.getOwnMetadata(METADATA_KEYS.methodParameters, target, propertyKey) ??
    [];

  Reflect.defineMetadata(
    METADATA_KEYS.methodParameters,
    [...existing, definition],
    target,
    propertyKey
  );
};

const createParameterDecorator =
  (source: ParamSource, key?: string): ParameterDecorator =>
  (target, propertyKey, parameterIndex): void => {
    if (propertyKey === undefined) {
      throw new TypeError(
        `@${source}() can only be applied to controller methods.`
      );
    }

    appendParameterMetadata(target, propertyKey, {
      index: parameterIndex,
      source,
      key
    });
  };

export const Body = (): ParameterDecorator => createParameterDecorator("body");

export const Param = (key?: string): ParameterDecorator =>
  createParameterDecorator("param", key);

export const Query = (key?: string): ParameterDecorator =>
  createParameterDecorator("query", key);
