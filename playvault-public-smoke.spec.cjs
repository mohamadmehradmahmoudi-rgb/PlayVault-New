const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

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

    // Production acceptance tests must respect the server-enforced emergency lock.
    // When it is active, verify its countdown instead of clicking through the overlay.
    const emergencyLock = page.locator('#pvEmergencyLock');
    if (await emergencyLock.isVisible().catch(() => false)) {
      await expect(emergencyLock.locator('#pvEmergencyLockUntil')).toBeVisible();
      expect(await emergencyLock.evaluate(el => getComputedStyle(el).pointerEvents)).not.toBe('none');
      await page.close();
      return;
    }

    await page.locator('#pvLoginMore summary').click();
  await expect(page.locator('#pvLoginMore')).toHaveAttribute('open', '');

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
      duplicateIdValues: (() => { const els=[...document.querySelectorAll('[id]')]; const ids=els.map(el=>el.id); return [...new Set(ids.filter((id,index)=>ids.indexOf(id)!==index))].map(id=>({id,count:ids.filter(x=>x===id).length,examples:els.filter(el=>el.id===id).slice(0,3).map(el=>({tag:el.tagName,parent:el.parentElement?.id||el.parentElement?.className,html:el.outerHTML.slice(0,260)}))})); })(),
      assistantCard: !!document.querySelector('.pv30-card-assistant'),
      fireOrbs: document.querySelectorAll('.pv30-fire-orb').length,
      planetOrbits: document.querySelectorAll('.pv30-planet-orbit').length
    }));

    console.log('PlayVault runtime duplicate IDs:', JSON.stringify(layout.duplicateIdValues));
    expect(layout.width).toBeLessThanOrEqual(layout.viewport + 1);
    if (device.name === 'mobile') {
      expect(layout.mainPosition).toBe('relative');
      expect(layout.loginPosition).toBe('relative');
    } else {
      expect(layout.mainPosition).toBe('fixed');
      expect(layout.loginPosition).toBe('absolute');
    }
    expect(layout.bodyAnimation).toBe('none');
    expect(layout.grayscale).toBe('none');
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
    expect(layout.grayscale).toBe('none');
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
    expect(home.dockCenterError).toBeLessThanOrEqual(10);
    expect(home.horizontalOverflow).toBeLessThanOrEqual(1);

    const catalog = await page.evaluate(() => {
      document.querySelectorAll('main > .view-pane').forEach(el => el.classList.remove('active'));
      const catalogView=document.querySelector('#catalog');
      if(catalogView){catalogView.classList.add('active');catalogView.hidden=false;catalogView.style.setProperty('display','block','important');}
      const grid = document.querySelector('#catalog #pv-app-download-card');
      const r = grid.getBoundingClientRect();
      return {
        display: getComputedStyle(grid).display,
        justify: getComputedStyle(grid).justifyContent,
        centerError: Math.abs((r.left+r.right)/2-innerWidth/2),
        width:r.width
      };
    });
    expect(catalog.centerError).toBeLessThanOrEqual(8);
    expect(catalog.width).toBeGreaterThan(0);
    expect(pageErrors).toEqual([]);
    await page.close();
  }
});

test('Android-only downloads and Eitaa/Telegram contact icons remain available', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });

  const downloads = await page.evaluate(() => {
    const cards = ['#pv-home-app-download', '#pv-app-download-card'].map(selector => document.querySelector(selector));
    return cards.map(card => ({
      android: card?.querySelector('.pv-app-download-android')?.getAttribute('href') || '',
      windowsDisabled: card?.querySelector('.pv-app-download-windows')?.getAttribute('aria-disabled') === 'true',
      iosDisabled: [...(card?.querySelectorAll('.pv-app-download-soon') || [])].some(el => /iOS/.test(el.textContent) && el.getAttribute('aria-disabled') === 'true')
    }));
  });
  expect(downloads).toHaveLength(2);
  for (const card of downloads) {
    expect(card.android).toContain('/releases/download/android-latest/PlayVault-Android-Release.apk');
    expect(card.windowsDisabled).toBe(true);
    expect(card.iosDisabled).toBe(true);
  }

  await page.evaluate(() => { const about=document.querySelector('#about'); if(about){about.classList.add('active');let node=about;while(node&&node!==document.body){node.hidden=false;if(getComputedStyle(node).display==='none')node.style.setProperty('display','block','important');if(getComputedStyle(node).visibility==='hidden')node.style.setProperty('visibility','visible','important');node=node.parentElement;}about.style.setProperty('display','block','important');about.style.setProperty('visibility','visible','important');} });
  await expect(page.locator('#about')).toBeVisible();
  const contacts = await page.evaluate(() => {
    const about = document.querySelector('#about');
    if(about){about.classList.add('active');about.hidden=false;about.style.setProperty('display','block','important');about.style.setProperty('visibility','visible','important');}
    const eitaa = about?.querySelector('.pv-eitaa-local-icon');
    const eitaaLink = about?.querySelector('a[href="https://eitaa.com/play_vault_now"]');
    const telegram = about?.querySelector('.pv-social-contact-card[aria-label*="Telegram"] svg');
    const telegramLink = about?.querySelector('a[href="https://t.me/PlayVaultOfficial"]');
    const size = el => { const r=el?.getBoundingClientRect(); return r ? {width:r.width,height:r.height,display:el?getComputedStyle(el).display:'missing',parent:el?.parentElement?.outerHTML?.slice(0,300)} : {width:0,height:0}; };
    return {eitaa:size(eitaa),telegram:size(telegram),eitaaLink:!!eitaaLink,telegramLink:!!telegramLink};
  });
  expect(contacts.eitaaLink).toBe(true);
  expect(contacts.telegramLink).toBe(true);
  expect(contacts.eitaa.width).toBeGreaterThanOrEqual(56);
  expect(contacts.eitaa.height).toBeGreaterThanOrEqual(56);
  expect(contacts.telegram.width).toBeGreaterThanOrEqual(56);
  expect(contacts.telegram.height).toBeGreaterThanOrEqual(56);
  await page.close();
});


test('language detection and Home/Profile language controls', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'fr-FR', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const translationResponses = [];
  page.on('response', response => {
    if (response.url().includes('translations.js')) translationResponses.push({ status: response.status(), url: response.url() });
  });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1800);
  const boot = await page.evaluate(() => ({
    i18n: !!window.PV_I18N,
    selector: !!document.getElementById('pvLang'),
    profileSelector: !!document.getElementById('pvLangProfile'),
    lang: document.documentElement.lang,
    available: window.PV_I18N?.availableLanguages || []
  }));
  console.log('PlayVault language boot:', JSON.stringify(boot), 'translation responses:', JSON.stringify(translationResponses));
  expect(boot.i18n).toBe(true);
  expect(boot.selector).toBe(true);
  expect(boot.lang).toBe('fr');
  expect(boot.available).toEqual(['fa','en','es','fr','de','zh-CN']);

  await page.evaluate(() => {
    const selector=document.getElementById('pvLang');
    selector.value='zh-CN';
    selector.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  expect(await page.evaluate(() => localStorage.getItem('pv_lang_user_choice'))).toBe('1');

  const phraseTranslation = await page.evaluate(() => {
    window.PV_I18N.setLanguage('en','auto');
    const holder=document.createElement('span');
    holder.textContent='گفتگو بارگذاری نشد: مشکل ارتباط با سرور';
    document.body.appendChild(holder);
    window.PV_I18N.translate(holder);
    const result=holder.textContent;
    holder.remove();
    return result;
  });
  expect(phraseTranslation.startsWith('Conversation could not be loaded:')).toBe(true);

  const profileSelector = await page.evaluate(() => {
    const profile=document.getElementById('profile');
    profile?.classList.add('active');
    const selector=document.getElementById('pvLangProfile');
    if(selector){selector.value='fa';selector.dispatchEvent(new Event('change',{bubbles:true}));}
    return !!selector;
  });
  expect(profileSelector).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await context.close();
});


test('private conversation layout does not overlap on mobile site or native WebView', async ({ browser }) => {
  const appSource = fs.readFileSync('apps/mobile/App.tsx', 'utf8');
  expect(appSource).toContain('pointerEvents="none" style={s.loader}');
  expect(appSource).not.toContain('nestedScrollEnabled={Platform.OS==="android"}');

  const cssMatch = appSource.match(/const APP_THEME_CSS = String\.raw\x60([\s\S]*?)\x60;/);
  expect(cssMatch, 'Native WebView stylesheet must be extractable for regression testing').not.toBeNull();
  const nativeCss = cssMatch[1];

  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }]) {
    const page = await browser.newPage({ viewport });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => !!document.getElementById('pv-dm-fullpage-layout-v3012'), null, { timeout: 20000 });
    await page.evaluate(() => {
      document.body.classList.add('pv-authenticated');
      const dm = document.querySelector('#dm');
      dm.classList.add('active');
      window.pvDmShowChatPage(true);
    });

    const measure = async () => page.evaluate(() => {
      const root = document.querySelector('#dm');
      const layout = root?.querySelector('.pv23-dm-layout');
      const inbox = layout?.firstElementChild;
      const chat = layout?.lastElementChild;
      const messages = root?.querySelector('.pv23-chat-messages');
      const composer = root?.querySelector('#pvDmComposer');
      const rect = el => {
        const r = el?.getBoundingClientRect();
        return r ? { left:r.left, right:r.right, top:r.top, bottom:r.bottom, width:r.width, height:r.height } : null;
      };
      const m = rect(messages), c = rect(composer);
      return {
        layoutDisplay: layout ? getComputedStyle(layout).display : 'missing',
        layoutDirection: layout ? getComputedStyle(layout).flexDirection : 'missing',
        inboxDisplay: inbox ? getComputedStyle(inbox).display : 'missing',
        chatDisplay: chat ? getComputedStyle(chat).display : 'missing',
        chatPosition: chat ? getComputedStyle(chat).position : 'missing',
        featuresPanel: (() => { const el=document.querySelector('#pvPrivateFeaturesPanel'); return el ? { tag:el.tagName.toLowerCase(), open:el.open, height:rect(el)?.height } : null; })(),
        root: rect(root), rootPosition: root ? getComputedStyle(root).position : 'missing', rootAnimation: root ? getComputedStyle(root).animationName : 'missing', rootTransform: root ? getComputedStyle(root).transform : 'missing', rootFilter: root ? getComputedStyle(root).filter : 'missing', rootInset: root ? {top:getComputedStyle(root).top,bottom:getComputedStyle(root).bottom,left:getComputedStyle(root).left,right:getComputedStyle(root).right} : null, mainRect: rect(document.querySelector('body>main')), ancestorStyles: root ? [root.parentElement,root.parentElement?.parentElement,root.parentElement?.parentElement?.parentElement].filter(Boolean).map(el=>({tag:el.tagName,id:el.id,className:el.className,transform:getComputedStyle(el).transform,filter:getComputedStyle(el).filter,backdropFilter:getComputedStyle(el).backdropFilter,perspective:getComputedStyle(el).perspective,willChange:getComputedStyle(el).willChange,contentVisibility:getComputedStyle(el).contentVisibility,contain:getComputedStyle(el).contain,overflow:getComputedStyle(el).overflow,position:getComputedStyle(el).position,rect:rect(el)})) : [], windowScrollY:scrollY, visualViewport:window.visualViewport?{height:visualViewport.height,offsetTop:visualViewport.offsetTop,pageTop:visualViewport.pageTop}:null, messages:m, composer:c,
        horizontalOverflow: document.documentElement.scrollWidth-innerWidth,
        chatChildren: root?.querySelector('.pv23-dm-layout>.panel:last-child') ? [...root.querySelector('.pv23-dm-layout>.panel:last-child').children].map(el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return {tag:el.tagName,id:el.id,className:el.className,hidden:el.hidden,display:cs.display,position:cs.position,height:Math.round(r.height),width:Math.round(r.width)}; }) : [],
        composerChildren: composer ? [...composer.children].map(el => { const r=el.getBoundingClientRect(); const cs=getComputedStyle(el); return {tag:el.tagName,id:el.id,className:el.className,hidden:el.hidden,display:cs.display,position:cs.position,height:Math.round(r.height),width:Math.round(r.width)}; }) : [],
        formatButtons: composer ? [...composer.querySelectorAll('.pv-dm-format-tools button')].map(el => { const r=el.getBoundingClientRect(); return {text:el.textContent.trim(),height:Math.round(r.height),width:Math.round(r.width)}; }) : [],
        messagesComposerOverlap: !!m && !!c && m.bottom > c.top + 2
      };
    });

    const site = await measure();
    console.log('DM site layout metrics:', JSON.stringify(site));
    await page.waitForTimeout(600);
    const siteAfterPaneAnimation = await measure();
    console.log('DM site layout after pane animation:', JSON.stringify(siteAfterPaneAnimation));
    expect(site.rootAnimation).toBe('none');
    expect(site.rootTransform).toBe('none');
    expect(site.layoutDisplay).toBe('flex');
    expect(site.layoutDirection).toBe('column');
    expect(site.inboxDisplay).toBe('none');
    expect(site.chatDisplay).toBe('flex');
    expect(site.messages?.height).toBeGreaterThan(80);
    expect(site.featuresPanel?.tag).toBe('details');
    expect(site.featuresPanel?.open).toBe(false);
    expect(site.composer?.height).toBeGreaterThan(35);
    expect(site.messagesComposerOverlap).toBe(false);
    expect(site.horizontalOverflow).toBeLessThanOrEqual(1);

    await page.addStyleTag({ content: nativeCss });
    const nativeMount = await page.evaluate(() => {
      document.body.classList.add('pv-native-app');
      const t=document.getElementById('pv22DmText');
      if(!t||t.parentElement?.classList.contains('pv-native-chat-composer'))return {mounted:false,reason:'composer already wrapped or missing'};
      const p=t.parentElement;if(!p)return {mounted:false,reason:'composer parent missing'};
      const wrap=document.createElement('div');wrap.className='pv-native-chat-composer';p.insertBefore(wrap,t);
      let n=t,guard=0;while(n&&guard++<8){const next=n.nextElementSibling;wrap.appendChild(n);if(n.id==='pv22DmMsg')break;n=next;}
      return {mounted:true,children:wrap.children.length,containsText:wrap.contains(t),containsSend:wrap.contains(document.getElementById('pv22DmSendButton'))};
    });
    expect(nativeMount.mounted).toBe(true);
    expect(nativeMount.containsText).toBe(true);
    expect(nativeMount.containsSend).toBe(true);
    const native = await measure();
    native.nativeMount = nativeMount;
    native.composerWrapper = await page.locator('#pvDmComposer .pv-native-chat-composer').evaluate(el=>({height:Math.round(el.getBoundingClientRect().height),children:el.children.length,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight}));
    console.log('DM native layout metrics:', JSON.stringify(native));
    expect(native.rootAnimation).toBe('none');
    expect(native.rootTransform).toBe('none');
    expect(native.layoutDisplay).toBe('flex');
    expect(native.layoutDirection).toBe('column');
    expect(native.inboxDisplay).toBe('none');
    expect(native.chatDisplay).toBe('flex');
    expect(native.chatPosition).toBe('relative');
    expect(native.messages?.height).toBeGreaterThan(80);
    expect(native.featuresPanel?.tag).toBe('details');
    expect(native.featuresPanel?.open).toBe(false);
    expect(native.composer?.height).toBeGreaterThan(35);
    expect(native.messagesComposerOverlap).toBe(false);
    expect(native.horizontalOverflow).toBeLessThanOrEqual(1);
    expect(pageErrors).toEqual([]);
    await page.close();
  }
});


test('group and broadcast conversations keep their controls inside the mobile viewport', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() =>
    !!document.querySelector('#pvGroupCommunity') &&
    !!document.querySelector('#pvBroadcastChannels') &&
    !!document.getElementById('pvMessengerRefreshStyles') &&
    !!document.getElementById('pv-broadcast-channels-css'), null, { timeout: 30000 });

  await page.evaluate(async () => {
    document.body.classList.add('pv-authenticated');
    const communityView=document.querySelector('#community');
    if(typeof window.showView==='function')window.showView('community');
    document.querySelectorAll('main > .view-pane').forEach(el=>{
      const active=el===communityView;
      el.classList.toggle('active',active);
      el.hidden=!active;
      if(!active)el.style.setProperty('display','none','important');
    });
    if(communityView){
      communityView.hidden=false;
      communityView.style.removeProperty('display');
      communityView.classList.add('active');
      window.scrollTo(0,0);
      let node=communityView;
      while(node&&node!==document.body){
        node.hidden=false;
        if(getComputedStyle(node).display==='none')node.style.setProperty('display','block','important');
        if(getComputedStyle(node).visibility==='hidden')node.style.setProperty('visibility','visible','important');
        node=node.parentElement;
      }
    }
    const group = document.querySelector('#pvGroupCommunity');
    const groupDetail = group.querySelector('#pvGroupDetail');
    groupDetail.innerHTML = '<button class="pv-group-back">بازگشت</button><h3>گروه آزمایشی</h3><details class="pv-group-status"><summary>وضعیت</summary><p>آزمایش</p></details><div id="pvGroupMessages" class="pv-group-messages"><p>پیام آزمایشی</p></div><form id="pvGroupSend" class="pv-group-send"><textarea rows="2"></textarea><input type="file"><button>ارسال</button></form>';
    document.body.appendChild(group);
    group.classList.add('pv-group-chat-open');

    const channel = document.querySelector('#pvBroadcastChannels');
    const detail = channel.querySelector('#pvBroadcastDetail');
    detail.innerHTML = '<button class="pv-broadcast-back">بازگشت</button><div class="pv-broadcast-channel-head"><h4>کانال آزمایشی</h4></div><div class="pv-broadcast-posts"><article class="pv-broadcast-post">پست آزمایشی</article></div><form class="pv-broadcast-compose"><textarea rows="2"></textarea><button>انتشار</button></form>';
    document.body.appendChild(channel);
    channel.classList.add('pv-broadcast-chat-open');
    window.pvSyncCommunityOverlayViewport?.();
    await new Promise(resolve=>setTimeout(resolve,60));
  });

  const result = await page.evaluate(() => {
    const rect = el => { const r=el.getBoundingClientRect(); return {top:r.top,bottom:r.bottom,height:r.height,left:r.left,right:r.right}; };
    const group=document.querySelector('#pvGroupCommunity'), grid=group.querySelector('.pv-group-grid');
    const groupDetail=group.querySelector('#pvGroupDetail'), groupMessages=group.querySelector('#pvGroupMessages'), groupSend=group.querySelector('#pvGroupSend');
    const channel=document.querySelector('#pvBroadcastChannels'), channelDetail=channel.querySelector('#pvBroadcastDetail');
    const channelPosts=channel.querySelector('.pv-broadcast-posts'), channelCompose=channel.querySelector('.pv-broadcast-compose');
    return {
      groupPortal:group.parentElement===document.body,channelPortal:channel.parentElement===document.body,htmlFilter:getComputedStyle(document.documentElement).filter,htmlTransform:getComputedStyle(document.documentElement).transform,htmlBackdrop:getComputedStyle(document.documentElement).backdropFilter,bodyFilter:getComputedStyle(document.body).filter,bodyTransform:getComputedStyle(document.body).transform,bodyBackdrop:getComputedStyle(document.body).backdropFilter,windowScrollY:window.scrollY,mainScrollTop:document.querySelector('main')?.scrollTop,groupTop:getComputedStyle(group).top,groupLeft:getComputedStyle(group).left,groupTransform:getComputedStyle(group).transform,groupPerspective:getComputedStyle(group).perspective,groupContain:getComputedStyle(group).contain,groupContainerType:getComputedStyle(group).containerType,groupOffsetParent:group.offsetParent?.tagName+'#'+(group.offsetParent?.id||''),groupPosition:getComputedStyle(group).position,groupDisplay:getComputedStyle(group).display,
      groupRect:rect(group),gridRect:rect(grid),detailRect:rect(groupDetail),
      groupAncestors:(()=>{const out=[];let n=group.parentElement;while(n){const r=rect(n),cs=getComputedStyle(n);out.push({tag:n.tagName,id:n.id,cls:String(n.className).slice(0,120),position:cs.position,transform:cs.transform,filter:cs.filter,backdropFilter:cs.backdropFilter,contain:cs.contain,willChange:cs.willChange,contentVisibility:cs.contentVisibility,overflow:cs.overflow,overflowY:cs.overflowY,rect:r,scrollTop:n.scrollTop});if(n===document.documentElement)break;n=n.parentElement;}return out;})(),scrollY:window.scrollY,
      groupHeader:getComputedStyle(group.querySelector(':scope > div:first-of-type')).display,
      groupList:getComputedStyle(grid.firstElementChild).display,
      groupDetailDisplay:getComputedStyle(grid.lastElementChild).display,
      groupMessages:rect(groupMessages),groupSend:rect(groupSend),
      channelPosition:getComputedStyle(channel).position,channelRect:rect(channel),channelList:getComputedStyle(channel.querySelector('.pv-broadcast-list')).display,
      channelDetailDisplay:getComputedStyle(channelDetail).display,
      channelPosts:rect(channelPosts),channelCompose:rect(channelCompose),
      overflow:document.documentElement.scrollWidth-innerWidth,
      viewport:innerHeight
    };
  });
  console.log('Group/channel mobile geometry:', JSON.stringify(result));
  expect(result.groupPortal).toBe(true);
  expect(result.channelPortal).toBe(true);
  expect(result.htmlFilter).toBe('none');
  expect(result.groupPosition).toBe('fixed');
  expect(result.groupRect.top).toBeLessThanOrEqual(1);
  expect(result.groupRect.bottom).toBeLessThanOrEqual(result.viewport+1);
  expect(result.groupDisplay).toBe('flex');
  expect(result.groupHeader).toBe('none');
  expect(result.groupList).toBe('none');
  expect(result.groupDetailDisplay).toBe('flex');
  expect(result.groupMessages.height).toBeGreaterThan(100);
  expect(result.groupSend.bottom).toBeLessThanOrEqual(result.viewport+1);
  expect(result.channelPosition).toBe('fixed');
  expect(result.channelRect.top).toBeLessThanOrEqual(1);
  expect(result.channelRect.bottom).toBeLessThanOrEqual(result.viewport+1);
  expect(result.channelList).toBe('none');
  expect(result.channelDetailDisplay).toBe('flex');
  expect(result.channelPosts.height).toBeGreaterThan(80);
  expect(result.channelCompose.bottom).toBeLessThanOrEqual(result.viewport+1);
  expect(result.overflow).toBeLessThanOrEqual(1);
  await page.close();
});


test('audit visible untranslated Persian UI labels across six languages and core views', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.PV_I18N, null, { timeout: 30000 });
  const report = {};
  for (const language of ['fa','en','es','fr','de','zh-CN']) {
    report[language] = {};
    for (const view of ['home','catalog','profile','notifications','community','dm','pv23Admin','plus','about']) {
      const leftovers = await page.evaluate(async ({language,view}) => {
        document.body.classList.add('pv-authenticated');
        document.querySelectorAll('.view-pane').forEach(p=>p.classList.remove('active'));
        const pane=document.getElementById(view);
        if(pane)pane.classList.add('active');
        window.PV_I18N.setLanguage(language,'auto');
        await new Promise(resolve=>setTimeout(resolve,80));
        const skip='script,style,noscript,textarea,input,select,option,[contenteditable="true"],.notranslate,[translate="no"],.pv23-message,.pv-group-message,.pv-broadcast-post,.pv-broadcast-comment,.pv-user-generated,.pv-user-name,.pv-avatar,.device-chip,#deviceLabel,.pv-device-info,.pv-device-metrics';
        const walker=document.createTreeWalker(pane||document.body,NodeFilter.SHOW_TEXT);
        const values=[];
        let node;
        while((node=walker.nextNode())){
          const value=(node.nodeValue||'').trim();
          const parent=node.parentElement;
          if(!value||!parent||!/[\u0600-\u06FF]/.test(value)||parent.closest(skip)||/^[0-9۰-۹٠-٩\s.,٬%٪×x/+:-]+$/.test(value))continue;
          const style=getComputedStyle(parent);
          if(style.display==='none'||style.visibility==='hidden'||parent.getClientRects().length===0)continue;
          values.push(value.replace(/\s+/g,' '));
        }
        const unique=[...new Set(values)];
        return {count:unique.length,examples:unique.slice(0,(language==='fa'?100:30))};
      },{language,view});
      report[language][view]=leftovers;
    }
  }
  for (const language of ['en','es','fr','de','zh-CN']) {
    const remaining=Object.entries(report[language]).filter(([,result])=>result.count>0);
    expect(remaining,language+' has untranslated visible Persian UI: '+JSON.stringify(remaining)).toEqual([]);
  }
  console.log('Untranslated visible Persian UI audit:', JSON.stringify(report));
  await page.close();
});


test('diagnose all core view controls, clipping and fixed-dock collisions', async ({ browser }) => {
  const views=['home','catalog','profile','notifications','community','dm','pv23Admin','plus','about'];
  for (const viewport of [{width:390,height:844},{width:768,height:1024},{width:1365,height:900}]) {
    for (const id of views) {
      const page=await browser.newPage({viewport});
      await page.goto(BASE_URL,{waitUntil:'domcontentloaded',timeout:60000});
      await page.evaluate(()=>document.body.classList.add('pv-authenticated'));
      const report=await page.evaluate(async id=>{
        const pane=document.getElementById(id);
        if(!pane)return {id,missing:true};
        document.querySelectorAll('main>.view-pane').forEach(el=>{
          const active=el===pane;
          el.classList.toggle('active',active);
          el.hidden=!active;
          if(active){el.style.setProperty('display','block','important');el.style.setProperty('visibility','visible','important')}
          else el.style.setProperty('display','none','important');
        });
        pane.hidden=false;
        window.scrollTo(0,0);
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
        const visible=el=>{
          const cs=getComputedStyle(el),r=el.getBoundingClientRect();
          return cs.display!=='none'&&cs.visibility!=='hidden'&&Number(cs.opacity)!==0&&r.width>1&&r.height>1;
        };
        const controls=[...pane.querySelectorAll('button,input,select,textarea,a,[role="button"]')].filter(visible);
        const clipped=controls.filter(el=>{
          let p=el.parentElement,scrollable=false;
          while(p&&p!==pane){const cs=getComputedStyle(p);if(/auto|scroll/.test(cs.overflowX)){scrollable=true;break}p=p.parentElement}
          if(scrollable)return false;
          const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1;
        }).map(el=>({tag:el.tagName,id:el.id,text:(el.innerText||el.getAttribute('aria-label')||el.getAttribute('placeholder')||'').trim().slice(0,70),rect:(()=>{const r=el.getBoundingClientRect();return {l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom)}})()}));
        const overlaps=[];
        for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
          const a=controls[i],b=controls[j];if(a.contains(b)||b.contains(a))continue;
          const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
          const w=Math.max(0,Math.min(x.right,y.right)-Math.max(x.left,y.left));
          const h=Math.max(0,Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top));
          const area=w*h,small=Math.min(x.width*x.height,y.width*y.height);
          if(small>0&&area/small>.45){const cx=Math.max(x.left,y.left)+w/2,cy=Math.max(x.top,y.top)+h/2,hit=document.elementFromPoint(cx,cy);overlaps.push({a:(a.innerText||a.getAttribute('aria-label')||a.id||a.tagName).trim().slice(0,50),aId:a.id,b:(b.innerText||b.getAttribute('aria-label')||b.id||b.tagName).trim().slice(0,50),bId:b.id,ratio:Math.round(area/small*100),aRect:{l:Math.round(x.left),r:Math.round(x.right),t:Math.round(x.top),b:Math.round(x.bottom)},bRect:{l:Math.round(y.left),r:Math.round(y.right),t:Math.round(y.top),b:Math.round(y.bottom)},aParent:a.parentElement?.className||a.parentElement?.tagName,bParent:b.parentElement?.className||b.parentElement?.tagName,aDetails:a.closest('details')?{open:a.closest('details').open,display:getComputedStyle(a.closest('details')).display,contentVisibility:getComputedStyle(a.closest('details')).contentVisibility}:null,bDetails:b.closest('details')?{open:b.closest('details').open,display:getComputedStyle(b.closest('details')).display,contentVisibility:getComputedStyle(b.closest('details')).contentVisibility}:null,hit:hit?.id||hit?.className||hit?.tagName,aHit:!!hit&&(hit===a||a.contains(hit)),bHit:!!hit&&(hit===b||b.contains(hit))});}
        }
        const idCounts=new Map();for(const el of document.querySelectorAll('[id]'))idCounts.set(el.id,(idCounts.get(el.id)||0)+1);
        const duplicateIds=[...idCounts].filter(([,count])=>count>1).map(([id,count])=>({id,count}));
        const hiddenLeaks=[...document.querySelectorAll('[hidden]')].filter(el=>{const r=el.getBoundingClientRect();return getComputedStyle(el).display!=='none'&&r.width>1&&r.height>1}).map(el=>({id:el.id||'',className:typeof el.className==='string'?el.className:'',tag:el.tagName}));
        const dock=document.querySelector('.pv30-bottom-nav');
        const dr=dock&&visible(dock)?dock.getBoundingClientRect():null;
        const dockStyle=dock?getComputedStyle(dock):null;
        const dockCollisions=dr?controls.filter(el=>!dock.contains(el)&&!el.contains(dock)).filter(el=>{
          const r=el.getBoundingClientRect();return Math.min(r.right,dr.right)>Math.max(r.left,dr.left)&&Math.min(r.bottom,dr.bottom)>Math.max(r.top,dr.top)
        }).map(el=>{const r=el.getBoundingClientRect(),x=Math.max(r.left,dr.left),y=Math.max(r.top,dr.top),hit=document.elementFromPoint(x+Math.max(1,Math.min(r.right,dr.right)-x)/2,y+Math.max(1,Math.min(r.bottom,dr.bottom)-y)/2);return {text:(el.innerText||el.getAttribute('aria-label')||el.id||el.tagName).trim().slice(0,55),top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),elementZ:getComputedStyle(el).zIndex,topLayer:hit?.className||hit?.id||hit?.tagName,dockIsTopLayer:!!hit&&(hit===dock||dock.contains(hit))}}):[];
        const homeNodes=id==='home'?['.pv30-home-hero','#pvNextDashboard','#pvNextDashboard .pv-next-dashboard-head','#pvNextDashboard .pv-next-stats','#pvNextDashboard .pv-next-recent','#pvNextDashboard .pv-next-recent .pv-next-panel-head button','.pv30-home-heading','.pv30-home-grid'].map(sel=>{const el=pane.querySelector(sel);if(!el)return {sel,missing:true};const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return {sel,rect:{l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)},style:{display:cs.display,position:cs.position,margin:cs.margin,padding:cs.padding,minHeight:cs.minHeight}}}):[];
        const communityNodes=id==='community'?['.pv-next-create-group','.pv-next-create-group>label','#pvNextGroupDescription','.pv-next-player-discovery','.pv-next-player-search','#pvNextPlayerQuery','.pv-next-player-search button','#pvBroadcastJoinInvite','textarea#pv22CommunityText'].map(sel=>{const el=pane.querySelector(sel);if(!el)return {sel,missing:true};const r=el.getBoundingClientRect(),cs=getComputedStyle(el),d=el.closest('details');return {sel,rect:{l:Math.round(r.left),r:Math.round(r.right),t:Math.round(r.top),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)},style:{display:cs.display,position:cs.position,margin:cs.margin,transform:cs.transform,overflow:cs.overflow,gridArea:cs.gridArea,contentVisibility:cs.contentVisibility},detailsOpen:d?.open??null,detailsSelector:d?d.matches('details:not([open]) > :not(summary)'):null,parent:el.parentElement?.className||el.parentElement?.tagName,parentDisplay:el.parentElement?getComputedStyle(el.parentElement).display:null}}):[];
        return {id,exists:true,controls:controls.length,mainStack:getComputedStyle(document.querySelector('body>main')).zIndex,mainPosition:getComputedStyle(document.querySelector('body>main')).position,mainRect:(()=>{const m=document.querySelector('body>main'),r=m.getBoundingClientRect(),s=getComputedStyle(m);return {top:Math.round(r.top),bottom:Math.round(r.bottom),height:Math.round(r.height),scrollHeight:m.scrollHeight,clientHeight:m.clientHeight,scrollTop:m.scrollTop,overflowY:s.overflowY,paddingBottom:s.paddingBottom}})(),paneRect:(()=>{const r=pane.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom),width:Math.round(r.width),height:Math.round(r.height)}})(),scroll:{windowY:Math.round(scrollY),bodyHeight:Math.round(document.body.scrollHeight),paneScrollHeight:pane.scrollHeight,paneClientHeight:pane.clientHeight},dock:{z:dockStyle?.zIndex,rect:dr?{top:Math.round(dr.top),bottom:Math.round(dr.bottom)}:null},clipped,overlaps:overlaps.slice(0,20),dockCollisions,communityNodes,homeNodes,duplicateIds,hiddenLeaks};
      },id);
      console.log('CORE VIEW GEOMETRY',JSON.stringify({viewport:viewport.width+'x'+viewport.height,...report}));
      if(id==='pv23Admin')expect(report.dockCollisions.filter(x=>x.dockIsTopLayer)).toEqual([]);
      if(id==='community')expect(report.communityNodes.find(x=>x.sel==='.pv-next-create-group>label')?.style.display).toBe('none');
      await page.close();
    }
  }
});


test('standalone assistant and owner pages stay responsive across all six languages', async ({ browser }) => {
  const pages=['assistant.html','king.html'];
  const viewports=[{width:390,height:844},{width:768,height:1024},{width:1365,height:900}];
  const languages=['fa','en','es','fr','de','zh-CN'];
  for(const path of pages)for(const viewport of viewports){
    const page=await browser.newPage({viewport});
    await page.goto(new URL(path,BASE_URL).toString(),{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>!!window.PV_I18N?.getLanguage,{timeout:15000});
    await expect(page.locator('#pvLang')).toBeVisible();
    for(const lang of languages){
      await page.locator('#pvLang').selectOption(lang);
      await page.waitForTimeout(40);
      const metrics=await page.evaluate(()=>{
        const rect=el=>{if(!el)return null;const r=el.getBoundingClientRect();return {left:Math.round(r.left),right:Math.round(r.right),top:Math.round(r.top),bottom:Math.round(r.bottom),width:Math.round(r.width),height:Math.round(r.height)}};
        const visible=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&r.width>1&&r.height>1};
        const controls=[...document.querySelectorAll('button,input,select,textarea,a,[role="button"]')].filter(visible);
        const clipped=controls.filter(el=>{const r=el.getBoundingClientRect();return r.left < -1 || r.right > innerWidth+1}).map(el=>({id:el.id||'',text:(el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,40),rect:rect(el)}));
        const main=document.querySelector('main')||document.querySelector('.shell');
        const workspace=document.querySelector('#workspace'),accessStatus=document.querySelector('#accessStatus');
        const idCounts=new Map();for(const el of document.querySelectorAll('[id]'))idCounts.set(el.id,(idCounts.get(el.id)||0)+1);
        const duplicateIds=[...idCounts].filter(([,count])=>count>1).map(([id,count])=>({id,count}));
        const hiddenLeaks=[...document.querySelectorAll('[hidden]')].filter(el=>{const r=el.getBoundingClientRect();return getComputedStyle(el).display!=='none'&&r.width>1&&r.height>1}).map(el=>({id:el.id||'',className:typeof el.className==='string'?el.className:'',tag:el.tagName}));
        const messages=document.querySelector('#messages');
        const composer=document.querySelector('.composer-wrap,.composer');
        return {language:window.PV_I18N.getLanguage(),viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,main:rect(main),header:rect(document.querySelector('header')),messages:rect(messages),composer:rect(composer),workspaceHidden:workspace?.hidden??null,workspaceVisible:workspace?visible(workspace):false,accessStatusVisible:accessStatus?visible(accessStatus):false,duplicateIds,hiddenLeaks,clipped,controls:controls.length};
      });
      console.log('STANDALONE PAGE GEOMETRY',JSON.stringify({path,viewport:viewport.width+'x'+viewport.height,...metrics}));
      expect(metrics.language).toBe(lang);
      expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewport.width+1);
      expect(metrics.clipped).toEqual([]);
      if(path==='king.html'){
        expect(metrics.workspaceHidden).toBe(true);
        expect(metrics.workspaceVisible).toBe(false);
        expect(metrics.accessStatusVisible).toBe(true);
      }
      if(path==='assistant.html'){
        expect(metrics.header.bottom).toBeLessThanOrEqual(metrics.viewport.height+1);
        expect(metrics.messages).not.toBeNull();
        expect(metrics.composer).not.toBeNull();
        expect(metrics.messages.bottom).toBeLessThanOrEqual(metrics.composer.top+2);
        expect(metrics.composer.bottom).toBeLessThanOrEqual(metrics.viewport.height+1);
      }
    }
    await page.close();
  }
});


test('mobile login remains vertically scrollable and native quick dock has exactly six actions', async ({ browser }) => {
  const appSource = fs.readFileSync('apps/mobile/App.tsx', 'utf8');
  const cssMarker = "const APP_THEME_CSS = String.raw`";
  const cssStart = appSource.indexOf(cssMarker);
  const cssEnd = cssStart < 0 ? -1 : appSource.indexOf("`;", cssStart + cssMarker.length);
  expect(cssStart, 'Native WebView stylesheet must be present').toBeGreaterThanOrEqual(0);
  expect(cssEnd, 'Native WebView stylesheet must have a closing template delimiter').toBeGreaterThan(cssStart);
  const nativeCss = appSource.slice(cssStart + cssMarker.length, cssEnd);

  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await expect(page.locator('#login')).toBeVisible({ timeout: 25000 });
  await page.addStyleTag({ content: nativeCss });
  await page.evaluate(() => document.body.classList.add('pv-native-app'));

  await page.locator('#pvLoginMore summary').click();
  const beforeScroll = await page.evaluate(() => ({
    mainPosition: getComputedStyle(document.querySelector('body>main')).position,
    mainOverflowY: getComputedStyle(document.querySelector('body>main')).overflowY,
    loginPosition: getComputedStyle(document.querySelector('#login')).position,
    documentHeight: document.documentElement.scrollHeight,
    viewportHeight: window.innerHeight,
    dockTargets: [...document.querySelectorAll('.pv30-bottom-nav .pv61-dock-item')]
      .filter(el => !el.hidden && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden')
      .map(el => el.dataset.target)
  }));
  expect(beforeScroll.mainPosition).toBe('relative');
  expect(beforeScroll.loginPosition).toBe('relative');
  expect(beforeScroll.documentHeight).toBeGreaterThan(beforeScroll.viewportHeight + 40);
  expect(beforeScroll.dockTargets).toEqual(['home','catalog','community','notifications','profile','dm']);

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect(pageErrors).toEqual([]);
  await page.close();
});

test('Winter Festival 2027 renders safely across desktop and mobile', async ({ browser }) => {
  for (const viewport of [{ width: 1365, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => window.PV_I18N?.setLanguage('fa', 'user'));
    const state = await page.evaluate(() => ({
      active: document.body.classList.contains('pv-winter-festival'),
      banner: !!document.querySelector('#pvWinterHomeBanner'),
      note: document.querySelector('#pvWinterPlusNote')?.textContent || '',
      buttons: document.querySelectorAll('[data-pv-winter-claim]').length,
      timers: document.querySelectorAll('[data-pv-winter-countdown]').length,
      particles: document.querySelectorAll('#pv-winter-festival-layer span').length,
      pointer: getComputedStyle(document.querySelector('#pv-winter-festival-layer')).pointerEvents,
      cssRules: (() => { const style = document.querySelector('#pv-winter-festival-style'); try { return style?.sheet?.cssRules?.length || 0; } catch (_) { return -1; } })(),
      prices: [...document.querySelectorAll('.pv24-plans .pv24-price')].map(x => x.textContent.replace(/\s+/g, ' '))
    }));
    expect(state.active).toBe(true);
    expect(state.banner).toBe(true);
    expect(state.note).toContain('۲۰٪');
    expect(state.note).toContain('Pro');
    expect(state.buttons).toBe(2);
    expect(state.timers).toBe(2);
    expect(state.pointer).toBe('none');
    expect(state.cssRules).toBeGreaterThan(0);
    expect(state.particles).toBeGreaterThan(0);
    expect(state.particles).toBeLessThanOrEqual(14);
    expect(state.prices[0]).toContain('۳۹٬۲۰۰');
    expect(state.prices[1]).toContain('۱۰۳٬۲۰۰');
    expect(state.prices[2]).toContain('۱۸۳٬۲۰۰');
    expect(state.prices[3]).toContain('۳۱۹٬۲۰۰');
    expect(pageErrors).toEqual([]);
    await page.close();
  }
});
test('Winter Festival snow respects reduced-motion preference', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const state = await page.evaluate(() => ({
    active: document.body.classList.contains('pv-winter-festival'),
    particles: document.querySelectorAll('#pv-winter-festival-layer span').length
  }));
  expect(state.active).toBe(true);
  expect(state.particles).toBe(0);
  await page.close();
});


test('Winter Festival automatically removes decorations and restores normal prices at expiry', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.clock.install({ time: new Date('2027-01-03T23:59:59+03:30') });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => window.PV_I18N?.setLanguage('fa', 'user'));
  expect(await page.locator('#pvWinterHomeBanner').count()).toBe(1);
  await page.clock.fastForward(2500);
  const expired = await page.evaluate(() => ({
    active: document.body.classList.contains('pv-winter-festival'),
    banner: !!document.querySelector('#pvWinterHomeBanner'),
    layer: !!document.querySelector('#pv-winter-festival-layer'),
    firstPrice: document.querySelector('.pv24-plans .pv24-price')?.textContent || ''
  }));
  expect(expired.active).toBe(false);
  expect(expired.banner).toBe(false);
  expect(expired.layer).toBe(false);
  expect(expired.firstPrice).toContain('۴۹٬۰۰۰');
  await page.close();
});

test('Winter Festival content follows the selected site language', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.evaluate(() => { window.PV_I18N?.setLanguage('fa', 'user'); window.PV_I18N?.setLanguage('en', 'user'); });
  await page.waitForTimeout(150);
  const copy = await page.evaluate(() => ({
    home: document.querySelector('#pvWinterHomeBanner')?.innerText || '',
    plus: document.querySelector('#pvWinterPlusNote')?.innerText || '',
    timer: document.querySelector('[data-pv-winter-countdown]')?.textContent || '',
    prices: [...document.querySelectorAll('.pv24-plans .pv24-price')].map(x => x.innerText)
  }));
  expect(copy.home).toContain('A new year, a fresh look in PlayVault');
  expect(copy.plus).toContain('20% off new Plus purchases');
  expect(copy.timer).toContain('days');
  expect(copy.prices[0]).toContain('49,000');
  expect(copy.prices[0]).toContain('39,200');
  expect((copy.home + copy.plus + copy.timer + copy.prices.join(' '))).not.toMatch(/[\u0600-\u06FF]/);
  await page.close();
});

test('native shell has a time-limited Winter Festival theme and prefers offline WebView cache',async()=>{
 const source=fs.readFileSync('apps/mobile/App.tsx','utf8'),config=JSON.parse(fs.readFileSync('apps/mobile/app.json','utf8'));
 expect(config.expo.version).toBe('2.5.3.12');expect(config.expo.android.versionCode).toBe(55);
 expect(source).toContain('pv-native-winter');expect(source).toContain('2027-01-04T00:00:00+03:30');
 expect(source).toContain('LOAD_CACHE_ELSE_NETWORK');expect(source).toContain('pv23-message.mine');
});

test('offline service worker caches public shell and serves saved home after disconnect',async({browser})=>{
 const context=await browser.newContext({serviceWorkers:'allow'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(BASE_URL,{waitUntil:'domcontentloaded',timeout:60000});
 await page.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js',{scope:'./'});await navigator.serviceWorker.ready});
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{timeout:15000});
 const cached=await page.evaluate(async()=>{const keys=await caches.keys(),cache=await caches.open(keys.find(x=>x.startsWith('playvault-shell-')));return{home:!!await cache.match('./index.html'),assistant:!!await cache.match('./assistant.html'),offline:!!await cache.match('./offline.html'),winter:!!await cache.match('./pv-winter-festival.js')}});
 expect(cached).toEqual({home:true,assistant:true,offline:true,winter:true});
 await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});await expect(page.locator('#login')).toBeVisible({timeout:15000});expect(errors).toEqual([]);await context.close();
});
