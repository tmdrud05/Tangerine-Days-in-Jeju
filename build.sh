#!/bin/sh
cd "$(dirname "$0")" && cat src/head.html src/data.js src/snd.js src/game.js | sed "s/__BUILD__/$(date +%s)/g" > index.html && echo "built index.html"
