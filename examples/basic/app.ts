import express from "express"

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Use,
  registerControllers
} from "../../src"

const authMiddleware = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void => {
  if (!req.headers.authorization) {
    res.status(401).json({ message: "Unauthorized" })
    return
  }

  next()
}

@Controller("/users")
class UserController {
  @Get("/")
  public getUsers(@Query("page") page?: string): unknown {
    return {
      users: [],
      page: page ?? "1"
    }
  }

  @Post("/:id")
  @Use(authMiddleware)
  public updateUser(
    @Param("id") id: string,
    @Body() body: Record<string, unknown>
  ): unknown {
    return {
      success: true,
      id,
      data: body
    }
  }
}

const app = express()
app.use(express.json())

registerControllers(app, [UserController])

app.use(
  (
    error: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    void _next
    res.status(500).json({ message: error.message })
  }
)

const port = Number(process.env.PORT ?? 3000)
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`)
})
