# RouteSculpt

> Decorator-first routing for Express, inspired by Spring Boot and NestJS.

`routesculpt` is a lightweight TypeScript library that brings clean,
controller-based routing to Express using decorators.

It lets you define routes with `@Controller`, `@Get`, `@Post`,
middleware with `@Use`, and request extraction with `@Body`,
`@Param`, and `@Query` — all without manually creating
`express.Router()` files.

Perfect for developers who love Express flexibility but want
framework-style elegance.

---

## ✨ Features

- 🎯 `@Controller("/base-path")` class decorators
- 🚦 HTTP method decorators: `@Get`, `@Post`, `@Put`, `@Delete`, `@Patch`
- 🛡️ `@Use(...)` middleware decorators on classes and methods
- 📦 Parameter decorators: `@Body`, `@Param`, `@Query`
- 🔄 `registerControllers(app, [...])` automatic route registration
- ⚡ Built-in async + sync error forwarding
- 📘 Full TypeScript typings
- 📦 ESM + CommonJS builds
- 🧩 Extensible parameter resolver hooks
- 🪶 Minimal overhead, no framework lock-in

---

## 📦 Installation

```bash
npm install routesculpt express reflect-metadata
```

---

## ⚙️ TypeScript Setup

Enable decorators in your `tsconfig.json`:

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

Also make sure to import metadata support **once** in your app entry:

```ts
import "reflect-metadata"
```

---

## 🚀 Quick Start

```ts
import "reflect-metadata"
import express from "express"
import {
  Body,
  Controller,
  Get,
  Post,
  Use,
  registerControllers
} from "routesculpt"

const authMiddleware: express.RequestHandler = (req, res, next) => {
  if (!req.headers.authorization) {
    res.status(401).json({ message: "Unauthorized" })
    return
  }
  next()
}

@Controller("/users")
class UserController {
  @Get("/")
  getUsers(req: express.Request, res: express.Response) {
    return res.json({ users: [] })
  }

  @Post("/")
  @Use(authMiddleware)
  createUser(@Body() body: Record<string, unknown>) {
    return {
      success: true,
      data: body
    }
  }
}

const app = express()
app.use(express.json())

registerControllers(app, [UserController])

app.listen(3000, () => {
  console.log("Server running on port 3000")
})
```

---

## 🧠 How It Works

RouteSculpt scans decorator metadata and automatically binds controller
methods to Express routes.

This means:

- no `express.Router()`
- no manual route wiring
- no separate route files
- no repetitive middleware chains

You write controllers. RouteSculpt handles the plumbing.

---

## 🎮 Decorators

### `@Controller(prefix)`

Defines the base path for all routes inside a class.

```ts
@Controller("/users")
class UserController {}
```

---

### `@Get | @Post | @Put | @Delete | @Patch(path)`

Attach HTTP routes to controller methods.

```ts
@Get("/")
@Post("/")
@Delete("/:id")
```

Multiple route decorators on the same method are supported.

---

### `@Use(...middlewares)`

Attach one or more Express middlewares.

### Class-level

```ts
@Use(authMiddleware)
@Controller("/admin")
class AdminController {}
```

### Method-level

```ts
@Get("/")
@Use(rateLimiter)
getDashboard() {}
```

---

### `@Body()`

Injects `req.body`.

```ts
@Post("/")
create(@Body() body: any) {}
```

---

### `@Param(key?)`

Extract route parameters.

```ts
@Get("/:id")
findOne(@Param("id") id: string) {}
```

Without a key:

```ts
@Param()
```

returns the full `req.params`.

---

### `@Query(key?)`

Extract query parameters.

```ts
@Get("/")
list(@Query("page") page: string) {}
```

Without a key:

```ts
@Query()
```

returns the full `req.query`.

---

## 🧩 API

## `registerControllers(app, controllers, options?)`

```ts
registerControllers(app, [UserController, HealthController], {
  controllerFactory: (ControllerClass) => new ControllerClass(),
  parameterResolvers: {
    body: ({ req }) => req.body
  }
})
```

### Options

### `controllerFactory`
Custom controller instantiation logic.

Useful for:
- dependency injection
- service containers
- singleton patterns
- testing mocks

### `parameterResolvers`
Override or extend how parameter decorators resolve values.

Perfect for:
- validation
- transformation
- schema parsing
- DTO mapping
- custom request sources

---

## ⚠️ Error Handling

All handlers are wrapped automatically.

### Supported
- sync exceptions
- async promise rejections
- thrown errors
- returned objects auto-serialized via `res.json()`

So this works:

```ts
@Get("/")
async getUser() {
  throw new Error("Something failed")
}
```

and still reaches Express error middleware correctly.

---

## 🏗️ Example Project Structure

```text
src/
 ├── controllers/
 │   └── user.controller.ts
 ├── middlewares/
 │   └── auth.middleware.ts
 └── server.ts
```

A runnable sample is available in:

```text
examples/basic/app.ts
```

---

## 🛠️ Scripts

```bash
npm run build
npm run test
npm run lint
```

Workflow test note: patch release for GitHub Actions publish validation.

---

## 🎯 Why RouteSculpt?

Express is battle-tested and flexible, but large projects often become messy
with scattered route files and repeated middleware logic.

RouteSculpt gives you:

- cleaner architecture
- controller separation
- annotation-driven routing
- better TypeScript ergonomics
- framework-like DX without framework heaviness

Think of it as **Spring MVC discipline with Express freedom**.

---

## 📜 License

MIT
