// Headless playtest harness (?autotest=1): drives the SAME press/release/
// step/key path a player uses through a full loop — cast, bite, tension
// fight, catch, shop buys, pause, restart — and prints one AUTOTEST line.
// Kept out of main.js so the rules file stays rules + loop only.

export function runAutotest(api) {
  const S = api.getState;
  const log = [];
  const run = (seconds, smartReel) => {
    const steps = Math.round(seconds * 60);
    for (let i = 0; i < steps; i++) {
      if (smartReel && S().mode === 'fight' && S().hooked) {
        api.setHeld(S().hooked.tension < 0.62 && S().hooked.surge <= 0 && S().hooked.surgeWarn <= 0);
      }
      api.step(1 / 60);
    }
  };
  const fishOnce = () => {
    if (S().mode === 'caught') api.press();
    api.press(); run(0.72);
    const chargeLog = `charging:${S().mode}:${S().charge.toFixed(2)}`;
    api.release(); run(1.0);
    const castLog = `afterCast:${S().mode}`;
    for (let i = 0; i < 40 && S().mode === 'waiting'; i++) run(0.25);
    const biteLog = `bite:${S().mode}`;
    let fightLog = 'fight:none';
    if (S().mode === 'bite') { api.press(); fightLog = `fight:${S().mode}:${S().hooked.species.name}`; }
    for (let i = 0; i < 120 && S().mode === 'fight'; i++) run(0.25, true);
    run(0.1);
    return [chargeLog, castLog, biteLog, fightLog];
  };
  log.push(`start:${S().mode}`);
  log.push(...fishOnce());
  log.push(`end:${S().mode}:catches=${S().catches}:coins=${S().coins}:worth=${S().dayWorth}`);
  // keep fishing (real catches, real coins) until the lantern is affordable
  for (let tries = 0; S().coins < 55 && tries < 5 && S().mode !== 'dayEnd'; tries++) {
    fishOnce();
    log.push(`extraCatch:catches=${S().catches}:coins=${S().coins}`);
  }
  api.key('b'); log.push(`shop:${S().mode}`);
  api.key('1'); log.push(`buyWorm:stock=${S().baitStock.worm}:coins=${S().coins}`);
  api.key('7'); log.push(`buyLantern:lv=${S().lanternLevel}:coins=${S().coins}`);
  api.key('b'); log.push(`closeShop:${S().mode}`);
  api.key('p'); log.push(`paused:${S().paused}`);
  api.key('p'); log.push(`resumed:${!S().paused}`);
  api.key('r'); log.push(`restart:${S().mode}:worth=${S().dayWorth}:lantern=${S().lanternLevel}`);
  const el = document.getElementById('autotest');
  el.hidden = false;
  el.textContent = `AUTOTEST ${log.join(' | ')}`;
  document.title = el.textContent;
}
