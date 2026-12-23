# Daft Hands Game

Play *Harder, Better, Faster, Stronger* with your own hands, in the browser, with a webcam.

Hold your hands the way the video does and the words come out: index up says WORK, turn your fist and it says MORE THAN. **WORK** is practice, with the fingers lit up. **HARDER** gives you three lives.

Keys: **R** starts over, **F** full screen, **M** flips the camera if your hands come out swapped.

Made by [peri.vj](https://peri.vj). It started as a TouchDesigner piece; this is the same game code, with the hands drawn in WebGL2.

## Run it

It is a static site: no build step. Serve the folder (`python -m http.server`) and open it over `https` or `localhost`, because browsers only give the camera there. On Vercel: import the repository, framework preset "Other", deploy.

## Sound

The hands play the voice over the track. The sound lives in the `audio/` folder.

## Credits

- After the video [Daft Hands](https://www.youtube.com/watch?v=K2cYWfq--Nw) by Austin Hall (FrEckle Studios)
- *Harder, Better, Faster, Stronger* by Daft Punk
- Hand tracking: [MediaPipe](https://ai.google.dev/edge/mediapipe) (Apache 2.0). It runs on your device; the camera is never sent anywhere
- Type: Gelasio (SIL Open Font License)
