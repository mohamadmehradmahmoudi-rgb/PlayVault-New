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
    await expect(page.locator('.pv-login-methods button')).toHaveCount(4);
    await expect(page.locator('#pvEmailOtpCode')).toHaveAttribute('maxlength', '6');
    await expect(page.locator('#pvPhoneOtpCode')).toHaveAttribute('maxlength', '6');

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
      assistantCard: !!document.querySelector('.pv30-card-assistant'),
      fireOrbs: document.querySelectorAll('.pv30-fire-orb').length,
      planetOrbits: document.querySelectorAll('.pv30-planet-orbit').length
    }));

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

test('authenticated desktop content and quick dock are centered across the viewport', async ({ browser }) => {
  for (const width of [1024, 1365, 1920]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const geometry = await page.evaluate(() => {
      document.body.classList.add('pv-authenticated');
      const main = document.querySelector('body > main');
      const dock = document.querySelector('.pv30-bottom-nav');
      const mainRect = main.getBoundingClientRect();
      const dockRect = dock.getBoundingClientRect();
      const mainCenter = (mainRect.left + mainRect.right) / 2;
      const dockCenter = (dockRect.left + dockRect.right) / 2;
      return {
        mainCenterError: Math.abs(mainCenter - window.innerWidth / 2),
        dockCenterError: Math.abs(dockCenter - window.innerWidth / 2),
        mainWidth: mainRect.width,
        dockWidth: dockRect.width,
        viewport: window.innerWidth,
        legacySidebarPresent: !!document.querySelector('body > header.top')
      };
    });
    expect(geometry.mainCenterError).toBeLessThanOrEqual(2);
    expect(geometry.dockCenterError).toBeLessThanOrEqual(2);
    expect(geometry.mainWidth).toBeGreaterThan(0);
    expect(geometry.dockWidth).toBeGreaterThan(0);
    expect(geometry.legacySidebarPresent).toBe(false);
    await page.close();
  }
});
