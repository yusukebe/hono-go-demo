# hono-go-demo

A [Hono](https://hono.dev) app with handlers written in Go.

Demo: https://hono-go-demo.yusukebe.workers.dev

The page at `/` is a Hono handler in TypeScript. The paths under `/go` are plain `net/http` handlers in Go. Both run in one Cloudflare Worker.

## How it works

[syumai/workers-go](https://github.com/syumai/workers-go) runs a Go `http.Handler` on Cloudflare Workers. Its build makes a module with a `fetch` function. `mount()` of Hono takes any `fetch` function, so the Go app goes into the Hono app with one line.

```ts
import { Hono } from 'hono'
import { mount } from 'hono/mount'
import goApp from '../build/worker.mjs'

const app = new Hono()

app.get('/', (c) => c.text('This is Hono'))
app.all('/go/*', mount(goApp.fetch))

export default app
```

The Go side is the standard library. Nothing in it knows about Hono.

```go
func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(User{ID: id, Name: "user-" + id, Go: runtime.Version()})
	})

	workers.Serve(mux)
}
```

Hono middleware runs for the Go handlers too. In this demo a middleware adds the `X-Powered-By: Hono` header to every response.

## Try it

You need Node.js 24 and Go 1.24 or later.

```sh
npm install
npm run dev
```

```sh
curl http://localhost:8787/
curl http://localhost:8787/go/hello
curl http://localhost:8787/go/users/123
curl -X POST -d 'hi' http://localhost:8787/go/echo
```

Deploy it to Cloudflare Workers:

```sh
npm run deploy
```

## Notes

- The Wasm file is about 6 MB, 1.7 MB after gzip.
- Read the request body with `io.ReadAll`. Copying it straight to the response with `io.Copy(w, r.Body)` failed here.

## Thanks

All the hard work is done by [syumai/workers-go](https://github.com/syumai/workers-go).
