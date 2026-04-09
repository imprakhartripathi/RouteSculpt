import express, { type NextFunction, type Request, type Response } from "express"
import request from "supertest"

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Use,
  registerControllers
} from "../src"

describe("registerControllers", () => {
  it("registers routes and supports direct response handling", async () => {
    @Controller("/users")
    class UserController {
      @Get("/")
      public list(req: Request, res: Response): Response {
        return res.json({ users: [] })
      }
    }

    const app = express()
    registerControllers(app, [UserController])

    await request(app).get("/users").expect(200, { users: [] })
  })

  it("injects body, params, and query values using parameter decorators", async () => {
    @Controller("/users")
    class UserController {
      @Post("/:id")
      public update(
        @Param("id") id: string,
        @Body() body: Record<string, unknown>,
        @Query("source") source?: string
      ): unknown {
        return { id, body, source }
      }
    }

    const app = express()
    app.use(express.json())
    registerControllers(app, [UserController])

    await request(app)
      .post("/users/42?source=admin")
      .send({ name: "alex" })
      .expect(200, {
        id: "42",
        body: { name: "alex" },
        source: "admin"
      })
  })

  it("runs route-level middleware before controller handlers", async () => {
    const authMiddleware = (
      req: Request,
      _res: Response,
      next: NextFunction
    ): void => {
      req.headers["x-auth-checked"] = "true"
      next()
    }

    @Controller("/posts")
    class PostController {
      @Get("/")
      @Use(authMiddleware)
      public list(req: Request): unknown {
        return { middlewareHit: req.headers["x-auth-checked"] === "true" }
      }
    }

    const app = express()
    registerControllers(app, [PostController])

    await request(app).get("/posts").expect(200, { middlewareHit: true })
  })

  it("forwards async errors to express error middleware", async () => {
    @Controller("/failing")
    class FailingController {
      @Get("/")
      public async fail(): Promise<never> {
        throw new Error("boom")
      }
    }

    const app = express()
    registerControllers(app, [FailingController])

    app.use(
      (
        err: Error,
        _req: Request,
        res: Response,
        _next: NextFunction
      ): void => {
        void _next
        res.status(500).json({ message: err.message })
      }
    )

    await request(app).get("/failing").expect(500, { message: "boom" })
  })

  it("supports inherited metadata and multiple route decorators on one method", async () => {
    class BaseController {
      @Get("/health")
      public health(): unknown {
        return { ok: true }
      }
    }

    @Controller("/system")
    class SystemController extends BaseController {
      @Get("/ping")
      @Post("/ping")
      public ping(): unknown {
        return { status: "up" }
      }
    }

    const app = express()
    registerControllers(app, [SystemController])

    await request(app).get("/system/health").expect(200, { ok: true })
    await request(app).get("/system/ping").expect(200, { status: "up" })
    await request(app).post("/system/ping").expect(200, { status: "up" })
  })
})
