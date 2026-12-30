/* Barrel export mapping each tool id to its mount function */
import { mountKeyboard } from './keyboard.js';
import { mountMouse } from './mouse.js';
import { mountMic } from './mic.js';
import { mountSpeaker } from './speaker.js';
import { mountWebcam } from './webcam.js';
import { mountPixel } from './pixel.js';
import { mountTouch } from './touch.js';
import { mountGamepad } from './gamepad.js';
import { mountTone } from './tone.js';
import { mountScreen } from './screen.js';
import { mountSpeed } from './speed.js';

export const VIEWS = {
  keyboard: mountKeyboard,
  mouse: mountMouse,
  mic: mountMic,
  speaker: mountSpeaker,
  webcam: mountWebcam,
  pixel: mountPixel,
  touch: mountTouch,
  gamepad: mountGamepad,
  tone: mountTone,
  screen: mountScreen,
  speed: mountSpeed
};
