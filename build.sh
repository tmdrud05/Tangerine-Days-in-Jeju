#!/bin/sh
cd "$(dirname "$0")" && cat src/head.html src/data.js src/game.js > index.html && echo "built index.html"
