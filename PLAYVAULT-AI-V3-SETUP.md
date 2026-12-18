# PlayVault AI V3 — deployment and setup report

Date: 2026-12-18

## Deployed backend
- Supabase Edge Function `playvault-ai`: version 18, ACTIVE, JWT verification enabled.
- Supabase Edge Function `playvault-ai-index`: version 1, ACTIVE, JWT verification enabled.
- Existing Groq key remains server-side; no provider secret was added to the repository or browser code.
- Fast text model default: `llama-3.1-8b-instant`.
- Strong text model default: `openai/gpt-oss-120b`.
- Vision model default: `qwen/qwen3.8-27b`.
- User can choose Auto / Fast / Strong in the assistant panel. Auto routes more complex prompts to the strong model.
- Groq model support is documented at https://console.groq.com/docs/models and vision support at https://console.groq.com/docs/vision.

## Website changes in both repositories
- Replaced the old compact assistant widget with a ChatGPT-style floating panel and animated purple orb.
- Added model selection, conversation history, rename/delete, new chat, user-controlled memory controls, file attachment, image attachment, web-search toggle, speech input, speech playback, stop, edit and regenerate controls.
- File extraction is local in the browser for PDF (up to 12 pages), DOCX, TXT, MD, CSV and JSON; extracted text is sent to the AI endpoint but is not uploaded to persistent storage by this feature.
- Image input supports PNG/JPEG/WebP up to 4 MB and is sent to the Groq vision model. The actual model availability depends on the connected Groq account.
- Voice uses browser SpeechRecognition and SpeechSynthesis; browser/device support and microphone permission are required.
- Stop aborts the browser's wait/request. It cannot guarantee that an upstream model request already received by the Edge Function is immediately cancelled.
- UI code is identical in both repositories (same index.html blob SHA after the last synchronized commit).

## Database changes
- pgvector extension installed in the `extensions` schema.
- Added a 1536-dimension vector column to `public.pv_ai_knowledge`, plus an HNSW cosine index.
- Added semantic search and admin-only embedding storage RPCs.
- Added conversation listing, full conversation loading, rename and delete RPCs.
- Database verification: 15 knowledge documents exist; currently 0 of 15 have embeddings.

## External configuration still required
1. Add `OPENAI_API_KEY` to Supabase Edge Function Secrets. It is used only server-side for `text-embedding-3-small` embeddings. Then sign in as an administrator and use the assistant's **ایندکس دانش** button. It indexes existing documents; semantic retrieval becomes active after embeddings exist.
2. Add `TAVILY_API_KEY` to Supabase Edge Function Secrets to enable live web search. The web-search toggle is already in the UI; without this secret the endpoint reports that web search is not configured. Tavily's API uses a Bearer authorization header and the basic search endpoint.
3. Do not paste either key into chat, website HTML, GitHub, or a public issue. A parent/guardian or authorized adult should manage provider accounts and billing where required.

Supabase Edge Function Secrets page:
https://supabase.com/dashboard/project/cjtfzplxfbyqhqtwwjlv/functions/secrets

## CI/CD status at report time
- Latest GitHub Pages build for PlayVault: in progress.
- Latest CodeQL for PlayVault: in progress.
- Latest CodeQL for PlayVault-New: queued/in progress.
- Security alert workflows: latest runs completed successfully at the time of the prior check; newer runs may still be queued.
- Recheck the latest Actions runs before claiming deployment or security scans have passed.

## Honest completion boundary
The application code and database plumbing for the listed features are deployed/committed. Semantic RAG is not yet operational until OPENAI_API_KEY is set and the admin indexing action processes the 15 documents. Web search is not operational until TAVILY_API_KEY is set. Voice depends on browser support. Image analysis depends on Groq vision model access. The UI changes are committed but final live-browser verification remains pending until GitHub Pages deployment completes.
