import assert from 'node:assert/strict';
import { once } from 'node:events';
import { chromium } from 'playwright';
import { createAppServer } from '../scripts/serve.mjs';

const server = createAppServer();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
try {
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE;
  browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'msedge' });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const map of ['foret-v1', 'starlit-v1', 'crepuscule-v1']) {
    await page.goto(`http://127.0.0.1:${server.address().port}/meta/engine/elemental-tower.html?board=${map}`);
    await page.evaluate(() => {
      const d = ElementalTowerDebug;
      d.newGame('endless', { seed: 361, sessionId: 'v361' });
      d.chooseAugment(d.state.augmentPending.ids[0]);
      d.state.gold = 2000;
      for (const i of [0, 1, 5, 6, 7]) ElementalV35.buySlot(i);
      d.state.board = ['givre','ronce','aegis','corail','mousse','bastion','luma','nyx']
        .map((type, i) => d.newUnit(type, [1,5,2,3,4,5,4,5][i]));
      d.redraw();
    });
    for (const [width, height] of [[320,568],[360,640],[360,740],[360,800],[390,844],[412,915],[430,932]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      const failures = await page.evaluate(() => {
        const d = ElementalTowerDebug;
        const stage = document.querySelector('#stage').getBoundingClientRect();
        const problems = [];
        for (const [i, slot] of d.MAP15.slots.entries()) {
          const node = document.querySelector(`[data-drop="board:${i}"]`);
          const rect = node.getBoundingClientRect();
          const x = stage.left + stage.width * slot.x / 360;
          const y = stage.top + stage.height * slot.y / 500;
          const check = (ok, reason) => { if (!ok) problems.push([i + 1, reason]); };
          check(Math.hypot(rect.left + rect.width/2 - x, rect.top + rect.height/2 - y) < 1, 'position');
          check(document.elementFromPoint(x,y)?.closest('.board-slot') === node, 'cible');
          const badge = node.querySelector('[data-slot-info]');
          const b = badge.getBoundingClientRect();
          check(badge.dataset.slotInfo === String(i) && badge.title.includes(d.DEFENSE.SLOTS[d.state.slotBonuses[i]].name), 'bonus');
          check(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('[data-slot-info]') === badge, 'cible bonus');
          const rank = d.state.board[i].rank;
          const stars = node.querySelector('.field-title b');
          if (rank < 5) check(stars.textContent === '★'.repeat(rank), 'étoiles');
          check(Boolean(node.querySelector('.rank-halo')) === (rank === 5), 'halo');
          if (rank === 5) check(node.querySelector('.max-rank-star').getBoundingClientRect().width >= 12, 'taille');
        }
        return problems;
      });
      if (process.env.PLAYTEST_SHOTS) await page.screenshot({path:`outputs/${map}-${width}.png`});
      console.log(map,width,failures);
      errors.push(...failures);
    }
  }
  assert.deepEqual(errors, []);
  const strikes = await page.evaluate(() => {
    const d = ElementalTowerDebug;
    return [1, 20, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 120].map(wave => {
      d.newGame('endless', { seed: 361, sessionId: 'siege-' + wave });
      d.chooseAugment(d.state.augmentPending.ids[0]);
      const state = d.state;
      state.wave = state.completedWaves = wave - 1;
      const unit = d.newUnit('bastion', 5);
      state.board[3] = unit;
      d.startWave();
      state.spawn = [];
      const point = d.MAP15.slots[3];
      for (let i = 0; i < 6; i++) {
        d.spawnEnemy('raider');
        Object.assign(state.enemies.at(-1), {
          x: point.x + 23, y: point.y, siegeTargetId: unit.id, strikeCD: 0
        });
      }
      const before = unit.hp + unit.shield;
      for (const enemy of state.enemies) d.updateEnemy(enemy, .05);
      const attackers = state.enemies.filter(enemy => enemy.strikeCD > 0).length;
      return { wave, attackers, damage: before - unit.hp - unit.shield, base: d.CHAOS.raiderDamage(wave) };
    });
  });
  for (const { wave, attackers, damage, base } of strikes) {
    const limit = wave < 50 ? 2 : wave < 60 ? 3 : wave < 70 ? 4 : 5;
    const multiplier = wave < 40 ? .5 + .1 * (wave - 1) / 39 : Math.min(1, .6 + (wave - 40) / 100);
    assert.equal(attackers, limit, 'vague ' + wave);
    assert.ok(Math.abs(damage - limit * base * multiplier) < 1e-6, 'dégâts vague ' + wave);
  }
  console.log('PASS six sapeurs par vague, plafonds et dégâts de siège vérifiés');
} finally {
  await browser?.close();
  server.close();
}
