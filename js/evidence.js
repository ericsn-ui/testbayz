/* Capturing live evidence from each test when recording a pass/fail verdict */
import { getVerdict, meta, ordered, picked, prefs, results, save, saveMeta, text } from './state.js';
import { TOOLS } from './tools.js';
import { logPast, paintPast } from './history.js';

export const myTools = () => ordered(TOOLS, prefs.home.order);
export const shown = () => myTools().filter(t => !prefs.home.hidden?.includes(t.id));

/* What each test saw when you gave your answer: [result, device name] */
export const EVIDENCE = {
  keyboard: () => [text('#count')],
  mouse: () => [`${text('#clicks')} clicks, scroll up ${text('#up')}, down ${text('#dn')}`],
  mic: () => {
    const verdict = getVerdict();
    return [verdict && verdict.state !== 'wait' ? '' : text('#msg'), picked()];
  },
  webcam: () => [text('#msg'), picked()],
  touch: () => [text('#cells') === 'Not run' ? '' : `${text('#cells')} squares touched`],
  gamepad: () =>
    text('#msg').startsWith('Connected: ')
      ? ['Controller connected', text('#msg').slice(11)]
      : [text('#msg')],
  tone: () => [`Last pitch ${text('#fout')}`],
  speed: () =>
    text('#down').endsWith('Mbps')
      ? [`Download ${text('#down')}, upload ${text('#upl')}, ping ${text('#ping')}`]
      : [''],
  screen: () => [
    [...document.querySelectorAll('#vals div')]
      .filter((d, i) => i === 0 || i === 5)
      .map(d => `${d.children[0].textContent}: ${d.children[1].textContent}`)
      .join(', ')
  ]
};

export function record(id, value) {
  const verdict = getVerdict();
  const [seen = '', device = ''] = EVIDENCE[id]?.() || [];
  const fact = [id !== 'screen' && verdict && verdict.state !== 'wait' && verdict.head, seen]
    .filter(Boolean)
    .join('. ');
  results[id] = value;
  meta[id] = { ...meta[id], fact, device, at: Date.now() };
  save();
  saveMeta();
  logPast(id, { status: value, fact });
  paintPast(id);
}

export function setResult(id, value, fact, device) {
  results[id] = value;
  meta[id] = { ...meta[id], fact, device: device || '', at: Date.now() };
  save();
  saveMeta();
  logPast(id, { status: value, fact });
}
