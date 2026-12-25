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
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const base = `http://127.0.0.1:${server.address().port}/meta`;
  await page.goto(`${base}/index.html`);
  await page.locator('main').getByText('Elemental Tower').first().waitFor();
  await page.locator('#app>nav a[href="#/ranking"]').first().click();
  await page.waitForURL(/#\/ranking$/);
  await page.locator('main[data-view="ranking"]').waitFor();
  console.log('PASS accueil et accès au classement');

  await page.goto(`${base}/engine/elemental-tower.html`);
  await page.waitForFunction(() => window.ElementalV35);

  const board = await page.evaluate(() => {
    const d = ElementalTowerDebug;
    d.newGame('endless', { seed: 36, sessionId: 'v36-glint', soul: 'glint' });
    const glintGold = d.state.gold;
    d.newGame('endless', { seed: 36, sessionId: 'v36-slots', soul: 'azure' });
    const initial = { gold: d.state.gold, slots: ElementalV35.slots() };
    const blockedByAugment = ElementalV35.buySlot(0);
    d.chooseAugment(d.state.augmentPending.ids.find(id => id !== 'spark'));
    d.state.gold = 39;
    const insufficient = ElementalV35.buySlot(0);
    d.state.gold = 110;
    document.querySelector('[data-drop="board:0"]').click();
    const afterPurchase = { gold: d.state.gold, slots: ElementalV35.slots() };
    const duplicate = ElementalV35.buySlot(0);
    const saved = structuredClone(d.chaosSnapshot());
    d.newGame('endless', { resume: true });
    const resumed = { gold: d.state.gold, slots: ElementalV35.slots() };

    const { slots351, ...legacy } = saved;
    localStorage.setItem(d.CHAOS.CHECKPOINT_KEY, JSON.stringify({ ...legacy, capacity35: 4 }));
    d.newGame('endless', { resume: true });
    const migratedQuota = ElementalV35.slots();
    delete legacy.capacity35;
    localStorage.setItem(d.CHAOS.CHECKPOINT_KEY, JSON.stringify(legacy));
    d.newGame('endless', { resume: true });
    return {
      glintGold, initial, blockedByAugment, insufficient, afterPurchase, duplicate, resumed,
      migratedQuota, migratedLegacy: ElementalV35.slots(), assisted: d.state.assisted344
    };
  });
  assert.deepEqual(board.initial, { gold: 110, slots: [2, 3, 4] });
  assert.equal(board.glintGold, 110, 'V40 : plus aucun bonus d’âme');
  assert.equal(board.blockedByAugment, false);
  assert.equal(board.insufficient, false);
  assert.equal(board.duplicate, false);
  assert.deepEqual(board.afterPurchase, { gold: 70, slots: [0, 2, 3, 4] });
  assert.deepEqual(board.resumed, board.afterPurchase);
  assert.deepEqual(board.migratedQuota, [0, 2, 3, 4]);
  assert.deepEqual(board.migratedLegacy, [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(board.assisted, true);
  console.log('PASS départ à 110 or, achats individuels et migration des sauvegardes');

  const siege = await page.evaluate(() => {
    const d = ElementalTowerDebug;
    d.newGame('endless', { seed: 37, sessionId: 'v36-siege' });
    d.chooseAugment(d.state.augmentPending.ids[0]);
    d.state.gold = 500;
    ElementalV35.buySlot(0);
    const tower = d.newUnit('corail', 1);
    d.state.board[0] = tower;
    d.state.board[2] = d.newUnit('aqua', 1);
    d.redraw();
    d.startWave();
    const blockedInCombat = ElementalV35.buySlot(1);
    const state = d.state;
    state.spawn = [];
    d.spawnEnemy('raider');
    const raider = state.enemies.at(-1);
    const slot = d.MAP15.slots[0];
    Object.assign(raider, { x: slot.x + 24, y: slot.y, siegeTargetId: tower.id, strikeCD: 0 });
    const resistanceBefore = ElementalFamily30Debug.stats.maree.resisted;
    tower.hp = 1;
    tower.shield = 0;
    d.updateBattle(.05);
    return {
      blockedInCombat,
      destroyed: state.board[0] === null,
      stillOpen: ElementalV35.slots().includes(0),
      resisted: ElementalFamily30Debug.stats.maree.resisted > resistanceBefore
    };
  });
  assert.deepEqual(siege, { blockedInCombat: false, destroyed: true, stillOpen: true, resisted: true });
  console.log('PASS la résistance de Marée ne rend pas les tours immortelles');

  await page.evaluate(() => {
    const d = ElementalTowerDebug;
    d.newGame('endless', { seed: 39, sessionId: 'v36-forge' });
    d.chooseAugment(d.state.augmentPending.ids[0]);
    Object.assign(d.state, { wave: 39, completedWaves: 39, gold: 1000 });
    d.state.board[2] = d.newUnit('bastion', 1);
    d.startWave();
    d.state.spawn = [{ at: 1000, kind: 'boss' }];
    d.state.board[2].shield = 60;
    d.defensePaint();
  });
  const alert = page.locator('.alert30');
  await alert.waitFor({ state: 'visible' });
  const shieldSelector = '[data-drop="board:2"] .tower-health>b';
  const shieldWidth = await page.locator(shieldSelector).evaluate(bar => bar.style.width);
  assert.ok(parseFloat(shieldWidth) > 0);
  await page.waitForFunction(width => {
    const mirror = document.querySelector('#vitals32 [data-mirror="2"] .v32-p2');
    return mirror?.style.width === width;
  }, shieldWidth);
  assert.equal(await page.evaluate(() => ElementalTowerDebug.openForge()), true);
  await page.locator('#augmentModal').waitFor({ state: 'visible' });
  assert.equal(await alert.isVisible(), false);
  await page.evaluate(() => ElementalTowerDebug.cancelForge());
  await alert.waitFor({ state: 'visible' });
  console.log('PASS bouclier de Bastion synchronisé et forge prioritaire sur l’alerte boss');

  const summons = await page.evaluate(() => {
    const d = ElementalTowerDebug;
    const family = ElementalFamily30Debug;
    const testPosition = (segment, progress) => {
      d.newGame('endless', { seed: 38, sessionId: 'v36-summons' });
      d.chooseAugment(d.state.augmentPending.ids[0]);
      Object.assign(d.state, { wave: 199, completedWaves: 199 });
      d.state.board[2] = d.newUnit('givre', 1);
      d.startWave();
      const state = d.state;
      state.spawn = [];
      d.spawnEnemy('boss');
      const boss = state.enemies.at(-1);
      const start = d.PATH[segment], end = d.PATH[segment + 1];
      Object.assign(boss, {
        x: start.x + (end.x - start.x) * progress,
        y: start.y + (end.y - start.y) * progress,
        segment, progress
      });
      const life = state.life;
      for (let i = 0; i < 4; i++) {
        boss.channel30 = 0;
        boss.summonClock = 0;
        family.b30Tick(.05);
      }
      // Isoler les dégâts des invocations de ceux du boss lui-même.
      boss.speed = 0;
      const minions = state.enemies.filter(enemy => enemy.summon30);
      const atBoss = minions.every(enemy =>
        enemy.x === boss.x && enemy.y === boss.y &&
        enemy.segment === boss.segment && enemy.progress === boss.progress
      );
      const lifeAtSpawn = state.life;
      d.updateBattle(.05);
      const lifeDuringAppearance = state.life;
      const remainedAtBoss = minions.every(enemy =>
        enemy.segment === segment && enemy.progress === progress
      );
      for (let i = 0; i < 20 && !state.finished; i++) d.updateBattle(.05);
      return {
        atBoss, remainedAtBoss, count: minions.length,
        noImmediateDamage: lifeAtSpawn === life && lifeDuringAppearance === life,
        movedOrReached: minions.some(enemy => enemy.reached || enemy.segment !== segment || enemy.progress > progress)
      };
    };
    return [
      testPosition(0, 0),
      testPosition(Math.floor(d.PATH.length / 2), .5),
      testPosition(d.PATH.length - 2, 1)
    ];
  });
  for (const result of summons) {
    assert.deepEqual(result, {
      atBoss: true, remainedAtBoss: true, count: 60 /* V41.1 : plafond de 60 vivantes (40 avant) */, noImmediateDamage: true, movedOrReached: true
    });
  }
  assert.deepEqual(errors, []);
  console.log('PASS 60 invocations à la position du boss, y compris au contact du Nexus');
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
