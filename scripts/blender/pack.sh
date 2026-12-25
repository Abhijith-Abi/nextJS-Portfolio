#!/bin/sh
# Preserve named joint origins and the transforms used by interactive IK.
set -eu
cd "$(dirname "$0")"
mkdir -p ../../public/cast
mkdir -p build/tmp
for input in build/*.glb; do
    gltfpack -i "$input" -o "build/tmp/packed.glb" -cc -ce ext -kn -km -vpf -vp 15
    mv "build/tmp/packed.glb" "../../public/cast/${input##*/}"
done
