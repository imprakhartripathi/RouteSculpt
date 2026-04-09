import { METADATA_KEYS } from "../core/metadata-keys";

const ensureLeadingSlash = (path: string): string => {
  if (!path) {
    return "/";
  }

  return path.startsWith("/") ? path : `/${path}`;
};

const removeTrailingSlash = (path: string): string => {
  if (path === "/") {
    return path;
  }

  return path.replace(/\/+$/, "") || "/";
};

const normalizeControllerPath = (path: string): string =>
  removeTrailingSlash(ensureLeadingSlash(path));

export const Controller = (prefix = "/"): ClassDecorator => {
  return (target) => {
    Reflect.defineMetadata(
      METADATA_KEYS.controllerPrefix,
      normalizeControllerPath(prefix),
      target
    );
  };
};
