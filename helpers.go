package main

import (
	"encoding/json/v2"
	"io"
	"net/http"
	"strings"
	"unicode"
	"unicode/utf8"
)

// validate and standardize user input
func cleanName(s string) (string, bool) {
	if !utf8.ValidString(s) || len(s) > 80 {
		return "", false
	}
	var b strings.Builder
	hasWordChar := false // tracks if letter or number was included in the name
	lastSep := false     // the last thing written was a separator
	for _, r := range strings.TrimSpace(s) {
		switch {
		case unicode.IsLetter(r), unicode.IsDigit(r):
			b.WriteRune(unicode.ToLower(r))
			hasWordChar, lastSep = true, false
		case r == '\'' || r == '\u2019': // apostrophe and curly apostrophe
			b.WriteByte('\'')
			lastSep = false
		case unicode.IsSpace(r), r == '-':
			if b.Len() > 0 && !lastSep { // only write if a seperator hasn't been written yet
				b.WriteByte('-')
			}
			lastSep = true
		default:
			return "", false
		}
	}
	out := strings.Trim(b.String(), "-'")
	return out, hasWordChar
}

// readJSON reads at most max bytes of the body into out. On failure it writes an error and returns false
func readJSON(w http.ResponseWriter, r *http.Request, max int64, out any) bool {
	defer r.Body.Close()
	buf, err := io.ReadAll(io.LimitReader(r.Body, max+1))
	if err != nil {
		writeErrJson(w, http.StatusBadRequest, "could not read body")
		return false
	}
	if int64(len(buf)) > max {
		writeErrJson(w, http.StatusRequestEntityTooLarge, "request body too large")
		return false
	}
	if err := json.Unmarshal(buf, out); err != nil {
		writeErrJson(w, http.StatusUnprocessableEntity, "request body formatted improperly")
		return false
	}
	return true
}

// guaranteed to (attempt to) respond with a valid JSON value
func writeErrJson(w http.ResponseWriter, code int, msg string) error {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	msgJson, err := json.Marshal(map[string]string{"error": msg})
	if err != nil {
		msgJson = []byte(`{"error":"Server error"}`)
	}
	_, err = w.Write(msgJson)
	return err
}

// writeJson writes marshals a go map and writes json to the response, with appropriate headers
// an error is returned if any occur
func writeJson(w http.ResponseWriter, code int, body map[string]any) error {
	byteJson, err := json.Marshal(body)
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	if err != nil {
		writeErrJson(w, http.StatusInternalServerError, "Internal server error")
		return err
	}
	w.WriteHeader(code)
	_, err = w.Write(byteJson)
	return err
}
