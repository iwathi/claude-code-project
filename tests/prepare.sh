#!/bin/sh
# Makes the fake camera picture (a person) that the tests aim at.
set -e
cd "$(dirname "$0")"; mkdir -p out
curl -sSf https://storage.googleapis.com/mediapipe-assets/pose.jpg -o out/pose.jpg
ffmpeg -loglevel error -y -loop 1 -i out/pose.jpg -t 1 -r 10 -vf "scale=960:640,crop=640:480:160:80" -pix_fmt yuv420p out/person.y4m
