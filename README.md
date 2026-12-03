# Антивишлист / AntiWishlist

**Вещи, которые уже со мной.** A cozy 2D personal museum, not a shopping list. The local owner adds items; guests open a read-only illustrated collection without installing AI.

## Start locally

Use Python 3.11 or 3.12 (recommended for ONNX wheels), Node 20+ only for tests. Install [Ollama](https://ollama.com/download) using its official installer.

```bash
git clone https://github.com/Debchik/AntiWishlist.git
cd AntiWishlist
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
ollama pull qwen2.5vl:3b
python server.py
```

Open **http://127.0.0.1:8765/**. Ollama must be running (if it is not already running, run `ollama serve` in another terminal). Windows PowerShell activation: `.venv\Scripts\Activate.ps1`. No GPU is required; Ollama can use supported GPUs automatically. Model downloads require internet initially. First neural segmentation downloads U2-Net weights; afterwards processing is local.

1. Click «Новая вещь», choose one or two photos of the same item. Use a well-lit, centered first photo for the drawing.
2. Click «Нарисовать и описать». Review the geometric sprite, name, optional author/brand, description, category, placement. Add a personal story if desired.
3. Save. The object appears in a free slot; additional rooms are created as needed. Click any object to inspect, edit or remove it. New collections start empty; old demo items can be removed using «Убрать демо».
4. The owner collection lives in this browser's localStorage. Export a backup using «Скачать коллекцию» before switching browser/origin or clearing storage. Import replaces the current collection after confirmation.

You can also run without AI using manual fields and category illustrations. To try the UI only, `python3 -m http.server 8765 --directory docs --bind 127.0.0.1` is enough; the analyze endpoint will be unavailable.

## Share with friends

### One-time public hosting (free GitHub Pages)
In this repository open Settings → Pages → Build and deployment → Deploy from a branch → main → /docs → Save. Once GitHub confirms the deployment, use the displayed URL (normally https://debchik.github.io/AntiWishlist/). The hosted app is always read-only; no inference endpoint or owner data is deployed.

### Snapshot link
From the local editor choose «Поделиться», enter the actual deployed URL and copy the link. The fragment encodes a compressed snapshot, not the original photos or private/demo objects. It is not secret: anyone with the link can see and forward it. It is immutable, so later edits do not change old links. Very large snapshots use the following approach instead.

### Stable URL with your latest collection
Click «Скачать room.json» in sharing, review the exported JSON and replace `docs/room.json` in your local repository with that file. Then commit and push:
```bash
git add docs/room.json
git commit -m "Publish my room"
git push
```
After Pages redeploys, friends can use the plain site URL. **Only publish things you intend to make public.** Public commits and old snapshot links cannot reliably be revoked; even if you delete items later, previous copies may exist. Never commit your private backup.

## AI architecture

- [rembg](https://github.com/danielgatis/rembg) / U2-NetP extracts the foreground on CPU. Set `AW_SEGMENT_MODEL=isnet-general-use` for a larger alternative.
- Pillow median-cut (7 colors) + OpenCV polygon approximation converts the cutout into up to 50 colored polygons (max 36 vertices each). The browser builds SVG using only validated numeric points and hex colors. This is a stylized tracing pipeline, not a learned SVG generator; complex transparent objects and fine book-cover text may be inaccurate.
- [Qwen2.5-VL 3B](https://ollama.com/library/qwen2.5vl) (default Ollama tag, ~3.2 GB model download) sees up to two photos and chooses metadata and a free placement from actual scene slots. Override with `AW_VISION_MODEL=qwen2.5vl:7b` if hardware permits. This is a vision-language model rather than a full audio/video omni model because only photos and text are needed. [Structured outputs](https://ollama.com/blog/structured-outputs) keep model output bounded; placement is revalidated by the browser.
- One local AI request, no cloud inference, no API key. Image data remains in memory; no source photo is stored in the collection. Original photos are not sent to guests. Model failures produce warnings and manual/category-icon fallbacks independently.

## Engineering
```text
docs/index.html   original illustrated SVG room and semantic interface
docs/style.css    responsive design, day/night
docs/core.js      collection schema, safe polygon data, slot allocation, snapshots
docs/app.js       editing, UI, local persistence, guest view, compressed links
docs/room.json    explicitly published public collection (empty by default)
server.py         Flask localhost-only API, neural segmentation, VLM
tests/            deterministic JS tests, mocked backend API tests
```

Run checks:
```bash
node --check docs/app.js
node --test tests/core.test.cjs
python -m unittest discover -s tests
```

Real-model smoke test: start Ollama and Flask, add a photo of a book, verify recognizable shapes and caption, then add a second item and ensure no slot overlap. Try with Ollama stopped to verify partial fallback. Test a public snapshot on another browser. This manual test requires downloaded model weights and is not covered by mocked API tests.

## Deliberate limitations

Single-owner, local-first; no user accounts or hosted database. Each themed room has 18 fixed collision-free slots; overflow rooms repeat their theme and furniture layout; AI suggests placement rather than generating arbitrary scene geometry. Item drawings are bounded stylizations, not photorealistic. The live public URL requires one-time hosting setup and explicit publication. Browser storage has quota limits; use backups. The built-in Flask server is for local use only, not public hosting.

## Character, wardrobe and seasonal home

- Open «Персонаж», upload a selfie (or take a photo on mobile). Local Qwen2.5-VL predicts an approximate palette, hairstyle, glasses and beard; a deterministic layered chibi SVG is drawn immediately in the preview. Fine-tune the fields, then save. This is a stylized likeness, not facial reconstruction. No original portrait is stored or exported.
- «Персонаж → Одежда» opens the same photo editor in clothing mode. A garment keeps both its photo-derived geometric inventory sprite and structured wearable attributes (type, style, two colors, pattern). Edit them before saving. Click a garment in the wardrobe to equip/remove it. Dress replaces top/bottom; outerwear, shoes, hats and accessories are independent. Wearing an item does not remove it from the room. One item per garment layer is supported.
- The first item of a category opens its themed room. Book → library; board game → game room; clothing → wardrobe; music/tech → studio; figure → gallery; hobby → workshop; decor/other → living room. Empty thematic rooms close automatically. More than 18 objects of a theme open an overflow room. Legacy items migrate to matching rooms automatically; valid existing positions in the correct theme are preserved. Rooms share a consistent furniture layout with distinct palettes and themed wall illustrations, not generated floorplans.
- Season selector supports automatic mode (December holiday, January–February winter, March–May spring, June–August summer, September–November autumn), plus all manual overrides. Changes affect sky, window, colors and holiday decorations. Guests can change their view without editing the collection.
- Public snapshots include only visible garments and their equipped references. The avatar profile is opt-in via «Публиковать мою внешность»; otherwise a generic character is published. Clothing, seasons and avatar settings are included in private JSON backups. Existing version-1 backups are normalized with defaults. Publishing a snapshot is irreversible for recipients who retain a copy.
- `docs/appearance.js` contains the original SVG layer renderer and room/season decorations. `POST /api/avatar` uses the same local Ollama model and validates the response. Photo-based character inference requires Ollama; manual customization works without it.
