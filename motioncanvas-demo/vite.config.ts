import {defineConfig} from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';
import ffmpeg from '@motion-canvas/ffmpeg';

export default defineConfig({
  plugins: [
    motionCanvas({
      // Write renders into the repo-root /outputs folder.
      output: '../outputs',
    }),
    ffmpeg(),
  ],
});
