const fs=require('node:fs');
const assert=require('node:assert/strict');
const js=fs.readFileSync('pv-messenger-v1.js','utf8');
const html=fs.readFileSync('index.html','utf8');
for(const token of ['pvMessengerSwitcher-dm','pvMessengerSwitcher-community','پیام خصوصی','گروه‌ها','کانال‌ها','aria-pressed','pvMessengerShowViewWrapped','pvBroadcastChannels','pvGroupCommunity']) {
 assert.ok(js.includes(token),`Missing unified messenger navigation contract: ${token}`);
}
assert.ok(html.includes('<section id="dm" class="view-pane"'),'Private messaging view must remain present');
assert.ok(html.includes('<section id="community" class="view-pane"'),'Community view must remain present');
assert.ok(html.includes('pv-messenger-v1.js'),'Unified messenger shell must be loaded');
assert.ok(html.includes('pv-dm-telegram.js')&&html.includes('pv-group-community.js')&&html.includes('pv-channel-community.js'),'Existing messaging engines must remain loaded during staged migration');
assert.ok(!/\.from\(['"](?:pv22_dm_messages|pv_group_messages|pv_channel_posts)['"]\)\.delete\(/i.test(js),'Navigation shell must not delete user messages');
console.log('PlayVault Messenger unified navigation contracts: PASS');