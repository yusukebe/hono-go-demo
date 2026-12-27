package main

import (
	"encoding/json"
	"io"
	"net/http"
	"runtime"

	"github.com/syumai/workers-go"
)

type User struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Go   string `json:"go"`
}

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /hello", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("Hello from Go!"))
	})

	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(User{ID: id, Name: "user-" + id, Go: runtime.Version()})
	})

	mux.HandleFunc("POST /echo", func(w http.ResponseWriter, r *http.Request) {
		b, err := io.ReadAll(r.Body)
		if err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		w.Write(b)
	})

	workers.Serve(mux)
}
