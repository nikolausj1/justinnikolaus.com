# Wine Cellar gallery preview

Open on the physical wooden rack and photographed labels. Show the native camera and confirmation views, then let the 3D camera find a slot beside a bottle detail. All app screens use the project’s sample cellar.

The physical reference is Wine Cellar/_inbox/3d fridge/loaded shelf types 2026-10-25/03-five-lanes-two-crosswise.jpg. Screens are the project’s demo-camera and realism simulator captures. The movie crops only the model viewport from the recorded in-app cinematic demo. To restore its ignored input from this folder:

```sh
ffmpeg -ss 15.5 -i "$HOME/_Developer/Wine Cellar/_review/load-day-2026-10-25/demo-cinematic.mp4" -t 5.4 -vf 'crop=660:630:72:746,fps=30' -c:v libx264 -crf 16 -preset fast -an assets/locate-bottle.mp4
```

Render at 30 fps with HyperFrames. The homepage uses the silent H.264 clip and its first frame under the wine-cellar-tour filename stem.
