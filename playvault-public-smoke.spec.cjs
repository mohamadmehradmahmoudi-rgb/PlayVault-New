const { test, expect } = require('@playwright/test');

const BASE_URL = process.env.PLAYVAULT_BASE_URL || 'https://mohamadmehradmahmoudi-rgb.github.io/PlayVault-New/';

async function openPage(browser, viewport) {
  const page = await browser.newPage({ viewport });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await expect(page.locator('#login')).toBeVisible({ timeout: 25000 });
  return { page, pageErrors };
}

for (const device of [
  { name: 'desktop', viewport: { width: 1365, height: 900 } },
  { name: 'mobile', viewport: { width: 390, height: 844 } }
]) {
  test(`public login and home shell: ${device.name}`, async ({ browser }) => {
    const { page, pageErrors } = await openPage(browser, device.viewport);

    await expect(page.locator('#pvEmail')).toHaveCount(1);
    await expect(page.locator('#pvPassword')).toHaveCount(1);
    await expect(page.locator('#pvLoginMore summary')).toBeVisible();

    await page.locator('#pvLoginMore summary').click();
    await expect(page.locator('.pv-login-methods button')).toHaveCount(1);
    await expect(page.locator('#pvAuthEmailTab')).toBeVisible();
    await expect(page.locator('#pvAuthPhoneTab')).toBeVisible();
    await expect(page.locator('#pvEmailOtpCode')).toHaveAttribute('maxlength', '6');
    await expect(page.locator('#pvTelegramOtpCode')).toHaveAttribute('maxlength', '6');

    const layout = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      mainPosition: getComputedStyle(document.querySelector('body > main')).position,
      loginPosition: getComputedStyle(document.querySelector('#login')).position,
      bodyAnimation: getComputedStyle(document.body).animationName,
      grayscale: getComputedStyle(document.documentElement).filter,
      duplicateIds: (() => {
        const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
        return ids.length - new Set(ids).size;
      })(),
      duplicateIdValues: (() => { const ids=[...document.querySelectorAll('[id]')].map(el=>el.id); return [...new Set(ids.filter((id,index)=>ids.indexOf(id)!==index))]; })(),
      assistantCard: !!document.querySelector('.pv30-card-assistant'),
      fireOrbs: document.querySelectorAll('.pv30-fire-orb').length,
      planetOrbits: document.querySelectorAll('.pv30-planet-orbit').length
    }));

    console.log('PlayVault runtime duplicate IDs:', layout.duplicateIdValues);
    expect(layout.width).toBeLessThanOrEqual(layout.viewport + 1);
    expect(layout.mainPosition).toBe('fixed');
    expect(layout.loginPosition).toBe('absolute');
    expect(layout.bodyAnimation).toBe('none');
    expect(layout.grayscale).toContain('grayscale(1)');
    expect(layout.duplicateIds).toBe(0);
    expect(layout.assistantCard).toBe(true);
    expect(layout.fireOrbs).toBe(5);
    expect(layout.planetOrbits).toBe(0);
    expect(pageErrors).toEqual([]);

    await page.close();
  });
}

test('standalone AI assistant: desktop and mobile layout', async ({ browser }) => {
  for (const viewport of [{ width: 1365, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(new URL('assistant.html', BASE_URL).toString(), {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    });

    await expect(page).toHaveTitle(/PlayVault AI/);
    await expect(page.locator('.composer textarea')).toHaveCount(1);
    await expect(page.locator('.send')).toHaveCount(1);

    const layout = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      grayscale: getComputedStyle(document.documentElement).filter
    }));
    expect(layout.width).toBeLessThanOrEqual(layout.viewport + 1);
    expect(layout.grayscale).toContain('grayscale(1)');
    expect(pageErrors).toEqual([]);
    await page.close();
  }
});

test('authenticated layout centers the page, home cards, catalog tiles and quick dock', async ({ browser }) => {
  for (const viewport of [
    { width: 1024, height: 900 },
    { width: 1365, height: 900 },
    { width: 1920, height: 1080 },
    { width: 390, height: 844 },
    { width: 768, height: 1024 }
  ]) {
    const page = await browser.newPage({ viewport });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });

    const home = await page.evaluate(() => {
      document.body.classList.add('pv-authenticated');
      document.querySelectorAll('main > .view-pane').forEach(el => el.classList.remove('active'));
      document.querySelector('#home')?.classList.add('active');
      const rect = el => {
        const r = el.getBoundingClientRect();
        return { left:r.left, right:r.right, top:r.top, width:r.width, center:(r.left+r.right)/2 };
      };
      const main = document.querySelector('body > main');
      const view = document.querySelector('#home');
      const grid = document.querySelector('.pv30-home-grid');
      const cards = [...(grid?.querySelectorAll(':scope > .pv30-home-card') || [])]
        .map(rect).filter(r => r.width > 0);
      const lastTop = cards.length ? Math.max(...cards.map(r => Math.round(r.top))) : 0;
      const lastRow = cards.filter(r => Math.abs(Math.round(r.top)-lastTop) <= 2);
      const avgLastCenter = lastRow.length ? lastRow.reduce((sum,r)=>sum+r.center,0)/lastRow.length : 0;
      const dock = document.querySelector('.pv30-bottom-nav');
      return {
        viewport: innerWidth,
        bodyPaddingRight: parseFloat(getComputedStyle(document.body).paddingRight),
        main: rect(main), view: rect(view), grid: rect(grid),
        cardCount: cards.length, lastRowCount: lastRow.length,
        lastRowCenterError: Math.abs(avgLastCenter-innerWidth/2),
        dock: rect(dock),
        dockCenterError: Math.abs(rect(dock).center-innerWidth/2),
        gridDisplay: getComputedStyle(grid).display,
        gridJustify: getComputedStyle(grid).justifyContent,
        horizontalOverflow: document.documentElement.scrollWidth-innerWidth
      };
    });

    expect(home.bodyPaddingRight).toBe(0);
    expect(home.main.width).toBeGreaterThan(0);
    expect(Math.abs(home.main.center-home.viewport/2)).toBeLessThanOrEqual(10);
    expect(Math.abs(home.view.center-home.viewport/2)).toBeLessThanOrEqual(10);
    expect(Math.abs(home.grid.center-home.viewport/2)).toBeLessThanOrEqual(10);
    expect(home.gridDisplay).toBe('flex');
    expect(home.gridJustify).toBe('center');
    expect(home.cardCount).toBeGreaterThan(5);
    expect(home.lastRowCount).toBeGreaterThan(0);
    expect(home.lastRowCenterError).toBeLessThanOrEqual(10);
    expect(home.dock.width).toBeGreaterThan(0);
    expect(home.dockCenterError).toBeLessThanOrEqual(3);
    expect(home.horizontalOverflow).toBeLessThanOrEqual(1);

    const catalog = await page.evaluate(() => {
      document.querySelectorAll('main > .view-pane').forEach(el => el.classList.remove('active'));
      document.querySelector('#catalog')?.classList.add('active');
      const grid = document.querySelector('#catalog .grid');
      const r = grid.getBoundingClientRect();
      return {
        display: getComputedStyle(grid).display,
        justify: getComputedStyle(grid).justifyContent,
        centerError: Math.abs((r.left+r.right)/2-innerWidth/2),
        width:r.width
      };
    });
    expect(catalog.display).toBe('flex');
    expect(catalog.justify).toBe('center');
    expect(catalog.centerError).toBeLessThanOrEqual(3);
    expect(catalog.width).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
    await page.close();
  }
});
