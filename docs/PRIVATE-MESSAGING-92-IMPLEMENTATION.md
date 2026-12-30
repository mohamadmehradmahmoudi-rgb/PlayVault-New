# PlayVault private messaging — 92-item delivery ledger

This ledger tracks implementation evidence. A feature is not considered complete merely because a table or UI control exists.

## Release gates

- [ ] Web: desktop and mobile browser regression tests.
- [ ] Android: signed build, low-memory smoke test, two-account chat test.
- [ ] iOS: production IPA build and two-account test.
- [ ] Windows: installer build and two-account test.
- [ ] Security: CodeQL, dependency audit, RLS policy review, storage-scan tests.
- [ ] Performance: Lighthouse on at least three runs; long-chat and upload stress tests.
- [ ] Calls: two physical devices on different networks; TURN relay test.
- [ ] E2EE: separate cryptographic design review, key lifecycle, multi-device recovery and independent audit. Do not claim E2EE before these gates pass.

## Item status

Status meanings: `existing` = code path exists, not necessarily device-verified; `partial` = some behavior exists but acceptance criteria are incomplete; `missing` = not implemented or no evidence found; `blocked` = requires infrastructure or external verification.

| # | Requirement | Initial evidence/status |
|---:|---|---|
| 1 | Full-screen conversation view | partial |
| 2 | Back to inbox | partial |
| 3 | Integrated messenger-style conversation UI | partial |
| 4 | Chat header with avatar, name and presence | partial |
| 5 | Real peer avatar with fallback | partial |
| 6 | Message bubbles, time and send/read state | partial |
| 7 | Composer fixed at bottom | partial — sticky composer wrapper added; mobile safe-area and independent history scrolling covered by CI contract; device verification pending |
| 8 | Responsive phone/tablet/desktop layout | partial — responsive flex/scroll layout added; tablet and multi-viewport browser regression still pending |
| 9 | Send and receive text | existing |
| 10 | Edit sent message | existing |
| 11 | Hide message for self | existing |
| 12 | Delete for everyone | existing |
| 13 | Reply to message | existing |
| 14 | Forward message | existing |
| 15 | Forward only selected message | existing |
| 16 | Text formatting | existing |
| 17 | Emoji reactions | existing |
| 18 | Categorized searchable emoji picker | existing |
| 19 | Multiple reactions per message | existing |
| 20 | Search messages in conversation | existing |
| 21 | Pin conversation | existing |
| 22 | Pin message | existing |
| 23 | Send image from gallery | existing |
| 24 | Image preview before sending | existing — local image preview uses object URLs and revokes them on refresh |
| 25 | Send video | existing |
| 26 | Video preview before sending | existing — local muted video preview before upload |
| 27 | Send documents and archives | existing |
| 28 | Show file name/type/size before send | existing — selected file name and size displayed; MIME validated at send time |
| 29 | Send audio file | existing |
| 30 | Record and send voice note | existing |
| 31 | Record round video | existing |
| 32 | Select multiple files | existing — multiple picker, maximum five files; simultaneous upload remains bounded to two |
| 33 | Per-chat media gallery | existing |
| 34 | Browse old chat media | missing |
| 35 | Upload status and errors | partial — 5 MB TUS chunks, per-chunk progress, server-offset recovery via HEAD and three bounded retries added; the upload session is memory-only (not resumed after page reload) and byte-level progress remains |
| 36 | Original-quality/compression choice | missing |
| 37 | View-once media | missing |
| 38 | Pause/resume recording | missing |
| 39 | Trim video before send | missing |
| 40 | In-app media/document viewer | missing |
| 41 | One-to-one voice call | existing |
| 42 | One-to-one video call | existing |
| 43 | Answer incoming call | existing |
| 44 | Reject/end call | existing |
| 45 | Mute microphone during call | existing |
| 46 | Toggle camera during call | existing |
| 47 | Group calls | blocked — requires an SFU/media provider, server-issued room tokens, group signaling, participant permissions and cross-network tests; no SFU credentials/provider are configured |
| 48 | Screen sharing in call | partial — one-to-one browser display-capture and WebRTC track replacement added; mobile support and group sharing remain unverified/missing |
| 49 | Call history and missed calls | partial — participant-scoped recent call history panel (50 records) added; staging/RLS and device regression tests pending |
| 50 | Search inbox | existing |
| 51 | Pinned chats at top | existing |
| 52 | Archive chat | existing |
| 53 | Mute chat notifications | existing |
| 54 | Chat folders | partial — synced folder tables, create/filter controls, current-chat assignment and per-folder filtering implemented on the PR branch; requires staging migration and account-level tests |
| 55 | Unread count | existing |
| 56 | Last message and timestamp in inbox | existing |
| 57 | Sort/filter chats | partial — recent/unread/name sorting and folder/pinned/search filters implemented; requires inbox regression tests |
| 58 | Online/offline presence | existing |
| 59 | Last seen | existing |
| 60 | Typing indicator | existing |
| 61 | Delivered/read receipts | existing |
| 62 | Presence privacy controls | partial — per-user online/last-seen visibility toggle and RLS-aware migration added; staging policy tests pending |
| 63 | Block user | existing |
| 64 | Report user/message | existing |
| 65 | Auto-delete after duration | existing |
| 66 | Clear conversation history | partial — self-only clear action uses existing server-validated hide path; needs pagination/retention and multi-device tests |
| 67 | Control attachment downloads/access | partial — sender can revoke/restore attachment access through a server RPC; Storage RLS enforces the flag, clean-scan state, non-deleted message and non-hidden message. Signed URLs expire in 60 seconds. True one-use streaming remains |
| 68 | RLS access protection | existing |
| 69 | Server-side validation of sensitive operations | existing |
| 70 | Deny access to deleted/hidden attachments | existing |
| 71 | Malware scanning for uploads | existing |
| 72 | End-to-end encryption | blocked — no E2EE claim; requires an independently reviewed protocol, device key lifecycle, recovery and external cryptographic audit |
| 73 | Idempotent send / duplicate prevention | existing |
| 74 | Faster history/read queries | existing |
| 75 | Parallel bounded uploads | existing |
| 76 | Fast upload acknowledgement | missing |
| 77 | Long-chat performance | existing |
| 78 | Reconnect/retry after network loss | partial — three bounded retries and offline reconnect wait added; resumable chunk offset recovery remains |
| 79 | Sticker packs | partial — GIPHY sticker search picker, authenticated proxy and isolated Deno URL/payload tests added; owner confirmed GIPHY_API_KEY is configured, but live provider invocation awaits safe deployment/testing |
| 80 | GIF search/send | partial — authenticated GIPHY search, G-rated results, pagination, allowlisted inline GIF display, i.giphy.com support and attribution added; owner confirmed GIPHY_API_KEY is configured, but live provider invocation awaits safe deployment/testing |
| 81 | Share location | partial — explicit one-time consent and rounded approximate coordinates; precise/live sharing intentionally not implemented |
| 82 | Share contact | partial — user can explicitly share a minimal PlayVault profile card containing display name and internal profile ID; no email or phone is shared. External phone-book contact sharing remains unimplemented |
| 83 | Scheduled messages | partial — service-role-only atomic worker RPC/Edge Function plus text scheduling and pending-cancel UI added; trusted recurring scheduler, attachment support and staging tests remain |
| 84 | Silent messages | partial — client flag and server RPC/notification suppression foundation added; trigger wiring/schema compatibility must be verified in staging |
| 85 | View-once message | missing — receipts are only audit metadata; true one-use delivery needs atomic server claim plus streaming proxy, not reusable signed URLs |
| 86 | Saved Messages | missing |
| 87 | Stories row | partial — expiry/visibility/view schema foundation exists; upload UI, private story bucket, malware-scan integration and access endpoint remain |
| 88 | Reaction effects/animation | partial — transient reaction burst after successful save; visual/device regression pending |
| 89 | Translate messages | missing — needs a privacy-reviewed provider path, explicit per-message action and safe language detection/output handling |
| 90 | Voice transcription | partial — consent-based Persian browser speech recognition fills editable composer; browser support and speech-provider privacy vary, no server-side transcription |
| 91 | Media albums and advanced sorting | missing |
| 92 | Multi-device synchronization | partial — device registration schema exists; secure device linking, change propagation, revocation UI and key synchronization remain |

## Latest implementation update

- Added a GIPHY-backed GIF/sticker picker with server-side API-key handling, authenticated search, G-rated content filtering, pagination, allowlisted media URLs, inline animated rendering, and provider attribution. The owner confirmed the GIPHY_API_KEY secret is configured in Supabase; the API key is never exposed to the client. Isolated Deno tests now cover URL host/protocol validation, unsafe payload rejection, query normalization and pagination bounds. Live provider invocation remains pending safe function deployment.
- Enhanced the storage scanner workflow with per-file download/scan/total timing logs, a batch summary, a harmless clean-file latency sample, and an EICAR antivirus-engine detection smoke test. The last historical production scanner run processed zero queued files, so it only proves the scanner setup/queue access succeeded in about 30 seconds; it does not establish real-file approval latency. A separate PR-only ClamAV smoke test measured a harmless tiny text sample at 8,923 ms and confirmed EICAR detection; it did not access the production queue or user files. The current production queue contains zero pending objects. The queue is polled every 15 minutes, which creates up to roughly 15 minutes of scheduled waiting before scanning begins (GitHub schedule delays may add more).

- Added a dedicated private-chat composer wrapper with sticky bottom positioning, safe-area padding, and independent message-history scrolling.
- Added inbox folder creation/filtering and current-conversation assignment against the user-scoped RLS folder tables; added recent/unread/name sorting and integrated folder filtering with pinned/search/archive behavior.
- Added a persisted call-history panel backed by the existing participant-scoped call table, plus a per-user presence visibility setting protected by a new RLS policy and Safe Mode-guarded RPC.
- Added a current-chat clear-history action that hides messages only for the signed-in user via the existing server-validated delete RPC; it does not delete the other participant's messages.
- Fixed the inbox profile query to actually select avatar data, and attached conversation metadata needed for folder filtering and sort order.
- Folder UI is intentionally staged behind the new migration; it must be tested against a staging database before production migration.
- Added CI assertions for composer controls, sticky positioning, independent scroll behavior, and mobile safe-area handling.
- Confirmed the existing attachment picker already supports multi-select (up to five files), image/video local previews, and selected-file name/size display; ledger statuses above now reflect this code evidence rather than marking those features missing.
- The composer and responsive layout remain partial until desktop/tablet/mobile browser and physical-device regression tests pass.

## New schema foundation added in this branch

- Per-user inbox folders and conversation membership.
- Per-user Saved Messages references.
- Scheduled-message queue records with sender-only RLS and idempotency keys. A trusted worker is still required.
- 24-hour contact stories and view records. Media storage scanning/access is still required.
- View-once receipts. Actual one-time signed media delivery is still required.
- Registered client-device records. This is not E2EE or complete multi-device synchronization.

## Non-negotiable implementation notes

- The current chat stores message content server-side; it is not E2EE.
- Current one-to-one WebRTC calls need TURN for network reliability; group calls and screen sharing need separate SFU/permissions work.
- View-once content must not be delivered through reusable signed URLs.
- Scheduled messages must be claimed and sent atomically by a trusted server worker, never by trusting client status updates.
- Stories must use the existing malware scanning pipeline and a private storage policy.
- Device records alone do not establish secure cross-device key synchronization.

- Added participant-scoped call history UI using the existing RLS-protected call records; only the signed-in caller/callee can read their own call entries.
- Added bounded three-attempt attachment upload retry, offline/online recovery waiting, per-file progress status, and aligned client validation with the server's 25 MB file limit. - Added a sender-controlled attachment-access toggle backed by a server RPC and Storage RLS. The sender can revoke or restore access to all files on their message; Storage now also rejects files tied to deleted or self-hidden messages and continues to require a clean malware-scan state. Signed URLs expire after 60 seconds; previously minted URLs can remain valid until that short expiry, and true one-use streaming is still outstanding. Follow-up adds 5 MB TUS chunks, HEAD-based server offset recovery and per-chunk progress; session recovery after a full page reload and byte-level progress remain outstanding.
- Added one-time approximate location sharing with an explicit confirmation before requesting browser geolocation; it is not live tracking and the user must approve each send.
- Added a consent-based PlayVault profile card share action. It shares only the signed-in user's display name and profile identifier, explicitly excludes email/phone, and renders a button to start a conversation; it does not access the device address book.
- Added a lightweight, self-cleaning reaction burst animation after a reaction is saved.
- Added one-to-one video-call screen sharing using the browser display-capture API, WebRTC track replacement, user-controlled stop, camera restoration, and cleanup when the call ends. Group screen sharing is still not implemented.
- Added consent-based Persian voice-to-text in the chat composer using the browser SpeechRecognition API. The user must approve before listening; recognized text remains editable and is never auto-sent. Browser support and speech-provider processing vary, so this is not a private server-side transcription service.
- Added a service-role-only scheduled-message Edge Function and an atomic database batch processor that locks due rows with SKIP LOCKED, reuses the existing DM core validation, and records sent/failed states. The text composer and pending-cancel UI are now present, but this remains partial until a trusted recurring scheduler is configured and staging tests pass; scheduled attachments are deliberately rejected for now.
- Added silent-message delivery: the client sends a server-validated flag, the transaction-local setting suppresses the notification before the atomic insert trigger runs, and the message retains its silent marker in the chat.
- Added a per-user presence visibility preference. The new migration lets users hide online/last-seen data from contacts while preserving access to their own settings; the RPC checks Safe Mode.
- These changes are on the PR branch only. The new presence migration has not been applied to production and needs staging database tests.
