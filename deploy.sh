#!/usr/bin/env bash
# 고객(herks@naver.com) Cloudflare 계정으로 Pages 배포
set -euo pipefail
cd "$(dirname "$0")"
[ -f .env ] && set -a && . ./.env && set +a
: "${CLOUDFLARE_ACCOUNT_ID:?.env에 CLOUDFLARE_ACCOUNT_ID(herks@naver.com 계정 ID)를 설정하세요}"
npx wrangler pages deploy public --project-name woori-test --branch main --commit-dirty=true
