#!/usr/bin/env bash
set -e

REPO_URL="github.com/WorldBankfinancials/World-Bank.git"

if [ -n "$1" ]; then
  TOKEN="$1"
elif [ -n "$GITHUB_TOKEN" ]; then
  TOKEN="$GITHUB_TOKEN"
else
  echo "Error: No GitHub token provided."
  echo "Usage: ./sync_to_github.sh <YOUR_GITHUB_PERSONAL_ACCESS_TOKEN>"
  echo "Or: GITHUB_TOKEN=<YOUR_TOKEN> ./sync_to_github.sh"
  exit 1
fi

echo "Setting authenticated remote URL..."
git remote set-url origin "https://${TOKEN}@${REPO_URL}"

echo "Pushing latest hardened code to main..."
git push -u origin main --force

echo "Resetting remote URL to safe unauthenticated format..."
git remote set-url origin "https://${REPO_URL}"

echo "Successfully synchronized to https://github.com/WorldBankfinancials/World-Bank (branch: main)"
