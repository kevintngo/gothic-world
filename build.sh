#!/bin/sh
# Draws everything again. All the drawing is done by the Blood code in src/.
#
#   ./build.sh                       the page and the pictures
#   ./build.sh page [ROOM ...]       the page: all its rooms, or only the ones named
#   ./build.sh pictures [ROOM ...]   the large pictures, and the whole sheet when no room is named
#   ./build.sh film FOLDER           the film; FOLDER holds the recorded notes its music is played with, see src/score.blood
set -eu
cd "$(dirname "$0")"

rooms="cathedral garden library court harbor market glasshouse opera observatory"
blood=$(command -v blood || echo "$HOME/.blood/bin/blood")
[ -d "$HOME/Documents/tools/blood" ] && export BLOOD_PKG_OFFICIAL_REPO="${BLOOD_PKG_OFFICIAL_REPO:-$HOME/Documents/tools/blood}"
export BLOOD_WASM_LD="${BLOOD_WASM_LD:-$PWD/.tools/lld/bin/wasm-ld}"
bake=.tools/bake
what=${1:-all}
[ $# -gt 0 ] && shift

# Runs a job for each room, two at a time: each already uses every core.
in_pairs() {
    job=$1
    shift
    while [ $# -gt 0 ]; do
        "$job" "$1" & one=$!
        if [ $# -gt 1 ]; then "$job" "$2" & wait $!; shift; fi
        wait $one
        shift
    done
}
# A room's lines and washes, then its people and everything that moves.
pack() { "$bake" page page "$1" && "$bake" cast page "$1"; }
# A room in the middle of a square sheet. All nine are the same size and at the same scale, each at a good moment.
picture() {
    case $1 in
        cathedral) name=1-cathedral moment=253 ;;
        garden) name=2-water-garden moment=40 ;;
        library) name=3-library moment=100 ;;
        harbor) name=4-harbor moment=18 ;;
        court) name=5-court moment=66 ;;
        market) name=6-market moment=30 ;;
        glasshouse) name=7-glasshouse moment=60 ;;
        opera) name=8-opera moment=108 ;;
        observatory) name=9-observatory moment=120 ;;
    esac
    "$bake" "$1" "pictures/$name.png,pictures/for-x/$name.jpg" 90 0.97 $moment 4096
}

echo "Building"
BLOOD_CPU=native "$blood" build city.bake.main -o "$bake"

if [ "$what" = all ] || [ "$what" = page ]; then
    "$blood" build city.web --target wasm32-unknown-unknown --emit cdylib -o .tools/ink.wasm
    "$bake" ink page .tools/ink.wasm
    "$bake" icon page/icon.png 64 0.5
    "$bake" loading page 90 0.8
    in_pairs pack ${*:-$rooms}
fi

if [ "$what" = all ] || [ "$what" = pictures ]; then
    mkdir -p pictures/for-x
    in_pairs picture ${*:-$rooms}
    [ $# -gt 0 ] || "$bake" sheet pictures/whole-sheet.png 90 0.6 30
fi

if [ "$what" = film ]; then
    "$blood" build city.score.main -o .tools/score
    swiftc -O film/encode.swift -o .tools/encode
    .tools/score "$1" film/music.wav
    frames=$(mktemp -d)
    node film/record.mjs "$frames" --part 1/3 & a=$!
    node film/record.mjs "$frames" --part 2/3 & b=$!
    node film/record.mjs "$frames" --part 3/3
    wait $a
    wait $b
    .tools/encode "$frames" film/music.wav film/gothic-world.mp4 1920 20
    rm -r "$frames"
fi

# Blood writes files only their owner can read. A web server needs more than that.
chmod -R a+rX page pictures film
