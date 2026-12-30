/* Online tone generator test module */
import { $, getVisit, onLeave, say } from '../state.js';
import { fill, panel } from '../ui.js';

export function mountTone(stage) {
  stage.innerHTML =
    panel(
      'play',
      'Play',
      `<div class="row"><button class="btn dot" type="button" id="go">Play tone</button><div class="seg" role="group" aria-label="Preset pitch">${[60, 440, 1000, 10000]
        .map(f => `<button type="button" data-f="${f}">${f < 1000 ? f + ' Hz' : f / 1000 + ' kHz'}</button>`)
        .join('')}</div></div><p class="msg" id="msg" aria-live="polite"></p>`
    ) +
    panel(
      'sound',
      'Sound settings',
      `<div class="field"><label for="freq">Pitch</label><input id="freq" type="range" min="0" max="1000" value="447"><output id="fout"></output></div>
      <div class="field"><label for="vol">Volume</label><input id="vol" type="range" min="0" max="100" value="15"><output id="vout">15%</output></div>
      <div class="field"><label for="wave">Wave</label><select id="wave"><option value="sine">Sine</option><option value="square">Square</option><option value="triangle">Triangle</option><option value="sawtooth">Sawtooth</option></select></div>`
    );

  let ac, osc, gain;
  let hz = 440;
  const vol = () => ($('#vol').value / 100) * 0.4;
  const show = () => {
    $('#fout').textContent = hz + ' Hz';
    if (osc) osc.frequency.value = hz;
  };
  const set = f => {
    hz = f;
    $('#freq').value = Math.round((Math.log(f / 20) / Math.log(1000)) * 1000);
    fill($('#freq'));
    show();
  };
  const stop = () => {
    osc?.stop();
    osc = null;
    if ($('#go')) $('#go').textContent = 'Play tone';
  };
  onLeave(() => {
    stop();
    ac?.close();
  });

  fill($('#vol'));

  $('#go').onclick = async () => {
    if (osc) {
      stop();
      return say($('#msg'), 'Stopped.');
    }
    const mine = getVisit();
    ac ??= new AudioContext();
    await ac.resume();
    if (osc || mine !== getVisit()) return;
    osc = ac.createOscillator();
    gain = ac.createGain();
    osc.type = $('#wave').value;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(vol(), ac.currentTime + 0.05);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    $('#go').textContent = 'Stop tone';
    say($('#msg'), 'Playing.');
  };

  $('#freq').oninput = e => {
    hz = Math.round(20 * 1000 ** (e.target.value / 1000));
    show();
  };
  $('#vol').oninput = e => {
    $('#vout').textContent = e.target.value + '%';
    if (osc) gain.gain.setTargetAtTime(vol(), ac.currentTime, 0.02);
  };
  $('#wave').onchange = e => {
    if (osc) osc.type = e.target.value;
  };
  stage.querySelectorAll('[data-f]').forEach(b => (b.onclick = () => set(+b.dataset.f)));
  set(440);
}
