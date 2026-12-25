// Local preview regression checks for the 2D architectural gallery and postcards.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadImage, createCanvas } from '@napi-rs/canvas';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const output = join(process.env.REVIEW_OUTPUT || 'work', 'postcards');
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_PATH });
const names = ['大隈講堂', '大隈重信像', '唐津城', '旧唐津銀行'];
const keys = ['okuma-auditorium', 'okuma-statue', 'karatsu-castle', 'karatsu-bank'];
const errors = [];
const modelRequests = [];

async function gallery(page) {
  await page.locator('#architecture').evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await page.locator('#architecture-view .arch-photo:enabled').waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('.arch-index button').count(), names.length);
  const overflow = await page.locator('#architecture-view').evaluate(el => el.scrollWidth - el.clientWidth);
  assert(overflow <= 1, 'Gallery overflows by ' + overflow + ' px');
}

async function checkStamps(page, count) {
  const stamps = page.locator('.postcard-stamps canvas');
  assert.equal(await stamps.count(), 4);
  assert.equal(await page.locator('.postcard-stamps [aria-label*="取得済み"]').count(), count);
  assert.equal(await page.locator('.postcard-all input').isVisible(), count === 4);
}

async function exportCard(page, width) {
  const print = page.locator('.postcard-print');
  const singleHeight = await print.evaluate(c => c.height);
  await page.locator('.postcard-all input').check();
  const [w, h] = await print.evaluate(c => [c.width, c.height]);
  assert(w >= 1280 && h > singleHeight, 'Additional stamp row missing');
  // Compare the caption strip before and after typing, then against the downloaded file.
  const band = [Math.round(w * .04), singleHeight - Math.round(w * .052), Math.round(w * .7), Math.round(w * .047)];
  const readBand = () => print.evaluate((c, bounds) => Array.from(c.getContext('2d').getImageData(...bounds).data), band);
  const before = await readBand();
  await page.locator('.postcard-message input').fill('早稲田と唐津の風景');
  const after = await readBand();
  assert(after.filter((value, i) => value !== before[i]).length > 100, 'Message did not affect the print');
  await page.screenshot({ path: join(output, 'all-stamps-' + width + '.png') });
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.postcard-save').click()]);
  assert.match(download.suggestedFilename(), /^karatsu-bank-\d{4}\.\d{2}\.\d{2}\.png$/);
  const path = join(output, 'all-four-' + width + '.png');
  await download.saveAs(path);
  const file = await readFile(path);
  assert.equal(file.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  const image = await loadImage(file);
  assert.deepEqual([image.width, image.height], [w, h]);
  const ctx = createCanvas(w, h).getContext('2d');
  ctx.drawImage(image, 0, 0);
  const saved = ctx.getImageData(...band).data;
  assert(saved.every((value, i) => Math.abs(value - after[i]) <= 2), 'Saved message differs from preview');
  const small = createCanvas(100, 100).getContext('2d');
  small.drawImage(image, 0, 0, 100, 100);
  const pixels = small.getImageData(10, 10, 80, 50).data;
  const colors = new Set();
  for (let i = 0; i < pixels.length; i += 4) colors.add((pixels[i] << 16) + (pixels[i + 1] << 8) + pixels[i + 2]);
  assert(colors.size > 250, 'Blank landscape');
  for (let i = 0; i < 4; i++) {
    const x = Math.round(w * (.027 + (i + .5) * .946 / 4));
    const seal = ctx.getImageData(x - 60, singleHeight + 15, 120, h - singleHeight - 30).data;
    assert(seal.some((value, n) => n % 4 === 0 && value < 170), 'Stamp missing at ' + i);
  }
  console.log('PNG', width, download.suggestedFilename(), w, h, colors.size);
}

async function verify(width, height, mobile) {
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
    acceptDownloads: true, locale: 'ja-JP', reducedMotion: mobile ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(25000);
  page.on('pageerror', error => errors.push([width, error.message]));
  page.on('response', response => { if (response.status() >= 400) errors.push([width, response.status(), response.url()]); });
  page.on('request', request => {
    if (/\.(glb|gltf|blend|fbx|obj)$/i.test(new URL(request.url()).pathname)) modelRequests.push(request.url());
  });
  const activate = locator => mobile ? locator.tap() : locator.click();
  const ready = () => page.locator('.arch-photo:enabled').waitFor();
  const play = page.locator('.arch-play');
  const card = page.locator('.arch-card');
  const dialog = page.locator('.postcard-dialog[open]');
  try {
    await page.goto(base, { waitUntil: 'load' });
    await gallery(page);
    await page.screenshot({ path: join(output, 'gallery-' + width + '.png'), scale: 'css' });
    assert.equal(await page.locator('.arch-playing').count(), 0);
    await activate(play);
    await page.locator('.arch-playing').waitFor();
    await page.locator('.arch-index button[aria-pressed="true"]').filter({ hasText: names[1] }).waitFor();
    await ready();
    await activate(play);
    assert.equal(await page.locator('.arch-playing').count(), 0);
    await activate(page.locator('.arch-prev'));
    await ready();
    assert.equal(await page.locator('.arch-notes h3').textContent(), names[0]);
    for (let i = 0; i < names.length; i++) {
      const choice = page.locator('.arch-index button').nth(i);
      await activate(choice);
      await ready();
      assert.equal(await choice.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.arch-notes h3').textContent(), names[i]);
      assert((await page.locator('.arch-photo img').last().getAttribute('src')).includes(keys[i]));
      const details = page.locator('.arch-details button');
      const overview = await page.locator('.arch-caption').textContent();
      for (let j = 0; j < 2; j++) {
        await activate(details.nth(j));
        await page.waitForFunction(() => {
          const image = document.querySelector('.arch-zoomed .arch-photo img:last-child');
          return image?.naturalWidth === 1536 && image.style.transform.includes('scale(');
        });
        assert.equal(await details.nth(j).getAttribute('aria-pressed'), 'true');
        assert.notEqual(await page.locator('.arch-caption').textContent(), overview);
      }
      await details.nth(1).focus();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.arch-zoomed').count(), 0);
      assert.equal(await page.locator('.arch-caption').textContent(), overview);
      const season = ['spring', 'summer', 'autumn', 'winter'][i];
      await activate(page.locator('#corners [value="' + season + '"]'));
      assert.equal(await page.locator('.arch-frame').isVisible(), true);
      await activate(card);
      await dialog.waitFor();
      assert((await page.locator('.postcard-place').textContent()).includes(names[i]));
      await checkStamps(page, i + 1);
      if (i === 3) await exportCard(page, width);
      if (i % 2) await page.keyboard.press('Escape');
      else await activate(page.locator('.postcard-close'));
      await page.locator('.postcard-dialog').waitFor({ state: 'detached' });
    }
    await page.reload({ waitUntil: 'load' });
    await gallery(page);
    await activate(card);
    await dialog.waitFor();
    await checkStamps(page, 4);
    assert.equal(await page.locator('.postcard-message input').inputValue(), '');
    await page.keyboard.press('Escape');
    await page.locator('.postcard-dialog').waitFor({ state: 'detached' });
    console.log('Gallery and retained stamps OK', width, height);
  } finally {
    await page.close();
  }
}

try {
  await verify(390, 844, true);
  await verify(1440, 900, false);
  assert.deepEqual(modelRequests, []);
  assert.deepEqual(errors, []);
  console.log('PASS');
} finally {
  await browser.close();
}
