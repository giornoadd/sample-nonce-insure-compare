#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────
# lint-api-spec.sh — Validate OpenAPI YAML using openapi-generator-cli
# Usage:  ./lint-api-spec.sh <path-to-openapi-yaml>
# Requires: Java 11+ (for openapi-generator-cli JAR) OR npx
# ──────────────────────────────────────────────────────────────
set -euo pipefail

SPEC_FILE="${1:?Usage: $0 <path-to-openapi-yaml>}"

if [[ ! -f "$SPEC_FILE" ]]; then
  echo "ERROR: File not found: $SPEC_FILE" >&2
  exit 1
fi

echo "── Validating OpenAPI spec: $SPEC_FILE ──"

# Strategy 1: npx (preferred — no global install needed)
if command -v npx &>/dev/null; then
  echo "Using npx @openapitools/openapi-generator-cli ..."
  npx --yes @openapitools/openapi-generator-cli validate -i "$SPEC_FILE"
  RESULT=$?

# Strategy 2: Global openapi-generator-cli (npm or brew install)
elif command -v openapi-generator-cli &>/dev/null; then
  echo "Using global openapi-generator-cli ..."
  openapi-generator-cli validate -i "$SPEC_FILE"
  RESULT=$?

# Strategy 3: Docker fallback
elif command -v docker &>/dev/null; then
  echo "Using Docker openapitools/openapi-generator-cli ..."
  docker run --rm \
    -v "$(cd "$(dirname "$SPEC_FILE")" && pwd):/spec" \
    openapitools/openapi-generator-cli validate \
    -i "/spec/$(basename "$SPEC_FILE")"
  RESULT=$?

else
  echo "ERROR: No suitable OpenAPI validator found." >&2
  echo "Install one of:" >&2
  echo "  npm install -g @openapitools/openapi-generator-cli" >&2
  echo "  brew install openapi-generator" >&2
  echo "  docker (for container-based validation)" >&2
  exit 1
fi

if [[ "$RESULT" -eq 0 ]]; then
  echo "✅ Validation passed — spec is OpenAPI 3.x compliant."
else
  echo "❌ Validation failed — fix the issues above and re-run." >&2
fi

exit "$RESULT"
