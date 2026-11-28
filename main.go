package main

import (
	"bytes"
	"embed"
	"encoding/csv"
	"encoding/json/v2"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"net/url"
	"os"
	"path"
	"strconv"
	"strings"
	"time"

	"github.com/alexedwards/flow"
	"github.com/fastly/compute-sdk-go/fsthttp"
	"github.com/fastly/compute-sdk-go/kvstore"
)

type session struct {
	seed  string
	start int64
}

type trial struct {
	VizNum   uint    `json:"vizNum"`
	Response float64 `json:"response"`
	Actual   float64 `json:"actual"`
}

const numTrials = 60

var (
	errInvalidToken  = errors.New("invalid token")
	errExpiredToken  = errors.New("token expired")
	errAlreadyExists = errors.New("response already stored")
)

//go:embed site
var embedded embed.FS

func main() {
	// Log service version.
	fmt.Println("FASTLY_SERVICE_VERSION:", os.Getenv("FASTLY_SERVICE_VERSION"))

	// Re-root the embedded filesystem so "site/" is not part of request paths.
	site, err := fs.Sub(embedded, "site")
	if err != nil {
		panic(fmt.Errorf("Error subrooting embedded filesystem: %v", err))
	}

	router := flow.New()
	router.HandleFunc("/api/start", startHandler, "GET")
	router.HandleFunc("/api/submit", submitHandler, "POST")
	router.HandleFunc("/...", staticHandler(site), "GET") //automatically adss OPTION and HEAD methods

	fsthttp.Serve(fsthttp.Adapt(router))
}

func resolve(site fs.FS, name string) (string, fs.FileInfo, bool) {
	candidates := []string{"index.html"}
	if name != "" {
		candidates = []string{name, name + ".html", path.Join(name, "index.html")}
	}
	for _, c := range candidates {
		// returns first matching candidate
		if info, err := fs.Stat(site, c); err == nil && !info.IsDir() {
			return c, info, true
		}
	}
	return "", nil, false
}

func staticHandler(site fs.FS) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Rooting the path before cleaning keeps ".." from escaping the site dir
		name := strings.TrimPrefix(path.Clean("/"+r.URL.Path), "/")

		file, info, ok := resolve(site, name)
		if !ok {
			http.NotFound(w, r)
			return
		}
		f, err := site.Open(file)
		if err != nil {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
			return
		}
		defer f.Close()

		w.Header().Set("Cache-Control", "no-cache") // allows force reloads
		readSeekF, ok := f.(io.ReadSeeker)
		if !ok {
			http.Error(w, "Internal server error", http.StatusInternalServerError)
		}
		http.ServeContent(w, r, info.Name(), info.ModTime(), readSeekF)
	}
}

func startHandler(w http.ResponseWriter, r *http.Request) {
	name, ok := cleanName(r.URL.Query().Get("name"))
	if !ok {
		writeErrJson(w, http.StatusUnprocessableEntity, "Invalid or missing name")
		return
	}

	key, err := getKey()
	if err != nil {
		fmt.Fprintf(os.Stderr, "getKey: %v\n", err)
		writeErrJson(w, http.StatusInternalServerError, "Server misconfigured")
		return
	}
	token, s, err := issue(key, name)
	if err != nil {
		fmt.Fprintf(os.Stderr, "issue: %v\n", err)
		writeErrJson(w, http.StatusInternalServerError, "Could not create session")
		return
	}

	writeJson(w, http.StatusOK, map[string]any{
		"token":     token,
		"seed":      s.seed,
		"start":     s.start,
		"expiresAt": s.start + int64(tokenTTL.Seconds()), // lets the client show a countdown
	})
}

func saveResponse(key string, csv, meta []byte) error {
	store, err := kvstore.Open(kvName)
	if err != nil {
		return err
	}
	err = store.InsertWithConfig(key, bytes.NewReader(csv), &kvstore.InsertConfig{
		Mode: kvstore.InsertModeAdd, Metadata: meta,
	})
	if err != nil {
		if _, lerr := store.Lookup(key); lerr == nil {
			return errAlreadyExists
		}
		return err
	}
	fmt.Fprintf(os.Stderr, "KEY=%s\nMETA=%s\n%s\n", key, meta, csv) // for dev only
	return nil
}

func buildCSV(respId string, trials []trial) ([]byte, error) {
	var buf bytes.Buffer
	w := csv.NewWriter(&buf)
	w.Write([]string{"participant", "trialN", "vizN", "response", "actual"})
	for i, t := range trials {
		w.Write([]string{
			respId,
			strconv.Itoa(i),
			strconv.FormatUint(uint64(t.VizNum), 10),
			strconv.FormatFloat(t.Response, 'f', 8, 64),
			strconv.FormatFloat(t.Actual, 'f', 8, 64),
		})
	}
	w.Flush()
	return buf.Bytes(), w.Error()
}

func submitHandler(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Token  string  `json:"token"`
		Name   string  `json:"name"`
		Trials []trial `json:"trials"`
	}
	if !readJSON(w, r, 256<<10, &req) {
		return
	}
	name, ok := cleanName(req.Name)
	if !ok || req.Trials == nil || len(req.Trials) != numTrials {
		writeErrJson(w, http.StatusUnprocessableEntity, "Invalid submission")
		return
	}

	key, err := getKey()
	if err != nil {
		fmt.Fprintf(os.Stderr, "getKey: %v\n", err)
		writeErrJson(w, http.StatusInternalServerError, "Server misconfigured")
		return
	}

	s, err := verify(key, req.Token, name)
	switch {
	case errors.Is(err, errExpiredToken):
		writeErrJson(w, http.StatusUnauthorized, "Time limit exceeded")
		return
	case err != nil:
		writeErrJson(w, http.StatusUnauthorized, "Invalid token")
		return
	}

	now := time.Now().Unix()
	respId := "resp-" + s.seed[:8]
	csv, err := buildCSV(respId, req.Trials)
	if err != nil {
		fmt.Fprintf(os.Stderr, "buildCSV: %v", err)
		writeErrJson(w, http.StatusInternalServerError, "Error generating CSV file")
		return
	}
	meta, err := json.Marshal(map[string]any{
		"name":       url.QueryEscape(name),
		"seed":       s.seed,
		"start":      s.start,
		"receivedAt": now,
		"elapsed":    now - s.start,
	})
	if err != nil {
		writeErrJson(w, http.StatusInternalServerError, "Could not encode metadata")
		return
	}
	switch err := saveResponse(respId, csv, meta); {
	case errors.Is(err, errAlreadyExists):
		writeErrJson(w, http.StatusConflict, "Already submitted")
	case err != nil:
		fmt.Fprintf(os.Stderr, "saveResponse: %v\n", err)
		writeErrJson(w, http.StatusInternalServerError, "Could not save response")
	default:
		writeJson(w, http.StatusOK, map[string]any{})
	}
}
