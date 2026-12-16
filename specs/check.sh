#!/bin/sh
# Model-check the TLA+ specs with TLC. Needs Java 11+.
# Usage: npm run spec   (downloads tla2tools.jar on first run)
set -e
cd "$(dirname "$0")"
JAR="${TLA_JAR:-.tlc/tla2tools.jar}"
if [ ! -f "$JAR" ]; then
  mkdir -p "$(dirname "$JAR")"
  curl -fsSL -o "$JAR" https://github.com/tlaplus/tlaplus/releases/download/v1.8.0/tla2tools.jar
fi
run() { # module, config
  echo "== TLC: $1 ($2)"
  java -XX:+UseParallelGC -cp "$JAR" tlc2.TLC -workers auto -metadir ".tlc/states/$2" -config "$2.cfg" "$1"
}
run MCGame MCGame          # safety: every rule on, all interleavings
run MCGame MCGameLive      # liveness: the game always ends
run Seats Seats            # reconnects: seats vs. channels
