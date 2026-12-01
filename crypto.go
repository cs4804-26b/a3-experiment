package main

import (
	"crypto/rand"
	"crypto/sha3"
	"crypto/subtle"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/fastly/compute-sdk-go/secretstore"
)

// fastly names
const (
	secretStoreName = "CS4804"
	secretName      = "A3-signing" // base64 of 32 random bytes
	kvName          = "survey_responses"
)

// response constants
const (
	tokenTTL = 6 * time.Hour
	label    = "a3-survey-v1" // allows for versioning
)

func randHex(n int) (string, error) {
	b := make([]byte, n)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

// get key from Fastly secret store
func getKey() ([]byte, error) {
	raw, err := secretstore.Plaintext(secretStoreName, secretName)
	if err != nil {
		return nil, err
	}
	k, err := base64.StdEncoding.DecodeString(strings.TrimSpace(string(raw)))
	if err != nil {
		return nil, fmt.Errorf("Error decoding secret: %w", err)
	}

	if len(k) != 32 {
		return nil, fmt.Errorf("Signing key must be exactly 32 bytes")
	}
	return k, nil
}

// mac returns (standard) base64(SHA3-256(key || label | prefix | name))
func mac(key []byte, prefix, name string) string {
	h := sha3.New256()
	h.Write(key)
	h.Write([]byte(label + "|" + prefix + "|" + name))
	return base64.StdEncoding.EncodeToString(h.Sum(nil))
}

func issue(key []byte, name string) (string, session, error) {
	id, err := randHex(16)
	if err != nil {
		return "", session{}, err
	}
	s := session{seed: id, start: time.Now().Unix()}
	prefix := fmt.Sprintf("%s.%d", s.seed, s.start)
	return prefix + "." + mac(key, prefix, name), s, nil
}

// verify checks the tag, then the time cap.
func verify(key []byte, token, name string) (session, error) {
	prefix, got, found := strings.CutLast(token, ".")
	if !found {
		return session{}, errInvalidToken
	}
	// compares the token provided and the recreated token
	if subtle.ConstantTimeCompare([]byte(got), []byte(mac(key, prefix, name))) != 1 {
		return session{}, errInvalidToken
	}
	// The prefix is now known to be one we issued, so parsing it is safe.
	seed, startStr, ok := strings.Cut(prefix, ".")
	start, err := strconv.ParseInt(startStr, 10, 64)
	if !ok || err != nil {
		return session{}, errInvalidToken
	}
	// Checked only after the tag, so expiry can't be probed with forged tokens.
	if age := time.Since(time.Unix(start, 0)); age < 0 || age > tokenTTL {
		return session{}, errExpiredToken
	}
	return session{seed: seed, start: start}, nil
}
