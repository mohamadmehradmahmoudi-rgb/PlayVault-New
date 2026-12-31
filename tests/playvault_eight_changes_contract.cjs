const fs = require('node:fs');
const assert = require('node:assert/strict');

const read = (path) => fs.readFileSync(path, 'utf8');
const html = read('index.html');
const i18n = read('translations.js');
const mobile = read('apps/mobile/App.tsx');
const runtime = read('pv-runtime-compat.js');
const dm = read('pv-dm-telegram.js');
const groups = read('pv-group-community.js');
const channels = read('pv-channel-community.js');
const messaging = read('pv-dm-telegram.js');
const release = read('.github/workflows/versioned-release.yml');
const displayNameMigration = read('supabase/migrations/20261231064946_prevent_new_duplicate_display_names.sql');

function section(source, start, end) {
  const from = source.indexOf(start);
  assert.notEqual(from, -1, 'Missing section: ' + start);
  const to = source.indexOf(end, from + start.length);
  return source.slice(from, to < 0 ? source.length : to);
}

// 1. Language detection, persistent manual choice, profile selector and native locale bridge.
for (const token of ["'en','es','fr','de','zh-CN'", 'ensureProfileLanguageControl', 'pvLangProfile',
  "localStorage.setItem('pv_lang',code)", "localStorage.setItem('pv_lang_user_choice','1')",
  'navigator.language', 'info.locale', 'window.PV_I18N']) {
  assert.ok(i18n.includes(token), 'Language contract missing: ' + token);
}
assert.ok(mobile.includes("locale:Intl.DateTimeFormat().resolvedOptions().locale"), 'Native locale is not passed to the web app.');

// 2. Android-only public distribution on Home and Library; Windows/iOS stay unavailable.
assert.ok(html.includes('id="pv-home-app-download"') && html.includes('id="pv-app-download-card"'), 'Home or Library app card is missing.');
assert.equal((html.match(/class="pv-app-download-option pv-app-download-android"/g) || []).length, 2, 'Both Home and Library must expose Android downloads.');
assert.ok((html.match(/Windows · Coming Soon/g) || []).length >= 2, 'Windows must remain Coming Soon in both cards.');
assert.ok((html.match(/iOS · Coming Soon/g) || []).length >= 2, 'iOS must remain Coming Soon in both cards.');
assert.ok(release.includes('Windows: Coming soon; no Windows installer is published.') &&
  release.includes('iOS: Coming soon; no iOS installer is published.'), 'Public release policy must explicitly exclude Windows and iOS.');

// 3. Location is requested only after a user action, once per request, and is not background-tracked.
assert.ok(html.includes('onclick="pvRequestDeviceLocation()"'), 'Location request must be user-initiated.');
assert.ok(mobile.includes('Location.requestForegroundPermissionsAsync()') && mobile.includes('Location.getCurrentPositionAsync('),
  'Native location must use foreground permission and one-shot position retrieval.');
assert.ok(!mobile.includes('watchPositionAsync('), 'Continuous native location tracking is not allowed by this contract.');
assert.ok(html.includes('It has not been sent to PlayVault servers.'), 'Local-only location privacy notice is missing.');

// 4. Private chats, groups and channels have full-screen conversation layouts and collapsible tools.
for (const token of ['#dm.pv-dm-chat-open', '#pvGroupCommunity.pv-group-chat-open', '#pvBroadcastChannels.pv-broadcast-chat-open']) {
  assert.ok(runtime.includes(token), 'Full-screen conversation style missing: ' + token);
}
assert.ok(dm.includes('pv-dm-chat-open'), 'Private conversation open/close state missing.');
assert.ok(groups.includes('pv-group-chat-open'), 'Group conversation open/close state missing.');
assert.ok(channels.includes('pv-broadcast-chat-open'), 'Channel detail open/close state missing.');

assert.ok(dm.includes('#dm.pv-dm-chat-open .pv23-dm-layout{display:flex!important;'), 'Mobile DM flex layout must override legacy display:block!important rules.');
assert.ok(dm.includes('#dm.pv-dm-chat-open .pv23-dm-layout{display:flex!important;flex-direction:column!important;'), 'Mobile DM must use a single-column full-screen layout.');
assert.ok(dm.includes('#dm.pv-dm-chat-open .pv23-dm-layout>.panel:first-child{display:none!important}'), 'Mobile DM must hide the inbox panel while a conversation is open.');
assert.ok(mobile.includes('body.pv-native-app #dm.pv-dm-chat-open .pv23-dm-layout{') && mobile.includes('flex-direction:column!important;'), 'Native WebView must override the legacy two-column DM layout.');

assert.ok(groups.includes('pv-group-options') && groups.includes('<summary>⚙️ گزینه‌ها و مدیریت گروه</summary>'), 'Group management options must be collapsible.');
assert.ok(channels.includes('pv-broadcast-options') && channels.includes('<summary>⚙️ گزینه‌ها و مدیریت کانال</summary>'), 'Channel management options must be collapsible.');
assert.ok(groups.includes('pv-group-status') && groups.includes('<summary>وضعیت و دسترسی گروه</summary>'), 'Group status must be collapsible.');
assert.ok(channels.includes('pv-broadcast-status') && channels.includes('<summary>وضعیت کانال و تعامل‌ها</summary>'), 'Channel status must be collapsible.');
assert.ok(html.includes('pv-dm-safety-tools') && html.includes('<summary>وضعیت و ایمنی گفتگو</summary>'), 'Private chat safety/block controls must be collapsible.');
assert.ok(html.includes('window.pvFriendlyError=pvFriendlyError;'), 'Friendly error mapper must be available to feature modules.');
for (const [name, source] of [['groups', groups], ['channels', channels], ['messaging', messaging]]) {
  assert.equal([...source.matchAll(/(?<![\w$.])[A-Za-z_$][\w$]*\??\.message\b/g)].length, 0,
    name + ' UI must not expose raw backend error messages.');
}
assert.ok(!html.includes('id="pvTelegramBotLink"'), 'Telegram login link must not create repeated IDs in dynamic login surfaces.');
assert.ok(html.includes('<details class="pv-dm-top-tools-wrap">') && html.includes('<details class="pv-dm-extra-tools">'),
  'Private-chat extra controls must be collapsible.');

// 5. Failed authentication does not create a local authenticated account; new display names are guarded server-side.
const signIn = section(html, 'async function pvSignIn()', 'async function pvSignOut()');
assert.ok(signIn.includes('if(error){') && signIn.includes('return;') && signIn.indexOf('if(error){') < signIn.indexOf("pv20PostAuth(data,'signin')"),
  'Failed sign-in must return before authenticated-account bridging.');
assert.ok(displayNameMigration.includes('DISPLAY_NAME_ALREADY_TAKEN') &&
  displayNameMigration.includes('Existing duplicate names are intentionally preserved'), 'Server-side unique display-name guard or legacy preservation missing.');

// 6. Legacy users can sign in with shorter passwords; the 12-character minimum is applied at sign-up.
const signUp = section(html, 'async function pvSignUp()', 'function pvKeepLoginOpen');
assert.ok(signUp.includes('pw.length<12'), 'New registration must require 12-character passwords.');
assert.ok(!signIn.includes('pw.length<12') && !signIn.includes('pw.length < 12'), 'Sign-in must not reject legacy shorter passwords.');

// 7. Friendly error mapper covers database schema, duplicate-name, permission, network and auth failures.
for (const token of ["function pvFriendlyError", "code==='23505'", "code==='42P01'", "code==='42703'",
  "code==='42501'", 'failed to fetch|network|connection|timeout', "Number(error?.status)===401"]) {
  assert.ok(html.includes(token), 'Friendly error mapping missing: ' + token);
}
for (const pattern of [
  /\.textContent\\s*=\\s*[^;\\n]{0,180}(?:e|error|err|fErr|rErr|deleteError)\??\.message[^;\\n]{0,180}/gi,
  /\.innerHTML\\s*=\\s*[^;\\n]{0,180}(?:e|error|err)\??\.message[^;\\n]{0,180}/gi,
  /alert\\([^)]{0,180}(?:e|error|err|deleteError)\??\.message[^)]{0,180}\\)/gi
]) {
  assert.equal([...html.matchAll(pattern)].length, 0, 'Raw backend error details must not be displayed to users.');
}

// 8. Eitaa and Telegram have separate local vector marks and independent official links.
assert.ok(html.includes('href="https://eitaa.com/play_vault_now"') && html.includes('class="pv-eitaa-local-icon"'),
  'Eitaa local icon/link missing.');
assert.ok(html.includes('href="https://t.me/PlayVaultOfficial"') && html.includes('aria-label="Telegram"'),
  'Telegram local icon/link missing.');

console.log('PlayVault eight-change static regression contracts passed.');
