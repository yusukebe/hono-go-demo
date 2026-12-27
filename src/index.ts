import { Hono } from 'hono'
import { mount } from 'hono/mount'
// @ts-expect-error The file is made by workers-assets-gen and has no types.
import goApp from '../build/worker.mjs'

const app = new Hono()

// A Hono middleware. It also runs for the Go handlers.
app.use('*', async (c, next) => {
  await next()
  c.header('X-Powered-By', 'Hono')
})

app.get('/', (c) =>
  c.text(
    [
      'Hono + Go (net/http) on Cloudflare Workers',
      '',
      'This page is a Hono handler in TypeScript.',
      'The paths under /go are net/http handlers in Go, run by syumai/workers-go:',
      '',
      '  GET  /go/hello',
      '  GET  /go/users/123',
      '  POST /go/echo',
      '',
      "  app.all('/go/*', mount(goApp.fetch))",
    ].join('\n')
  )
)

app.all('/go/*', mount(goApp.fetch))

export default app
