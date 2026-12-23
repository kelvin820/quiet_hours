# 馬拉喀什八景 · 完整提示詞與空間設計

使用內建 imagegen，每景各生成一張新圖；以文字統一不透明水彩、水彩、細鉛筆與紙紋，沒有拿舊城市的房間當構圖參考，也沒有覆寫任何既有城市。

本輪為八景原圖與獨立預覽；尚未接入正式播放器或部署。

## 八種空間與貓咪姿勢

| 時段 | 生活空間 | 格局與生活物件 | 貓 |
|---|---|---|---|
| 02:00 | 老城住宅 · 夜間內庭院 | 轉角低視角，左側編織椅、右側小水池、淺灰灰泥與局部綠白花磚；不放桌子 | 深灰貓蜷成一圈，睡在編織椅上，尾巴環住身體 |
| 06:00 | 老城屋頂 · 晾衣與清晨 | 斜向屋頂與右側窄樓梯，土紅矮牆、晾衣繩、塑膠洗衣盆；沒有茶桌或沙發 | 橘白貓沿著寬矮牆走，四肢有自然步幅、尾巴向上彎 |
| 08:00 | 老城巷口 · 鄰里麵包店 | 狹長巷道的斜透視，烤爐與麵包架在左、石門檻居中，木麵板與麵粉布袋 | 黑白貓端坐在寬石門檻，前腳併攏，尾巴放在身旁 |
| 10:30 | 工匠街 · 皮件修補工作間 | 後壁掛工具、右側窄工作檯、左側開著的木門；粗抹灰、水泥地、皮料與包裹 | 三花貓蹲在低淺紙箱裡，頭與兩隻前腳探出箱沿，後身及尾巴可見 |
| 13:00 | 住宅餐角 · 陰影裡的午休 | 一側靠牆低餐席、對側敞開的小廚房，素陶碗、麵包籃、黃綠格磚與門外小天井 | 奶油色短毛貓側躺在涼花磚上，後腳放鬆伸展，頭微微抬起 |
| 15:30 | 馬若雷勒花園意象 · 竹影小徑 | 彎曲花園小徑、中央低石臺、藍牆黃門與竹叢，無桌椅或室內窗框 | 棕虎斑貓在低石臺伸懶腰，前腿向前伸、臀部抬高、尾巴自然延伸 |
| 18:00 | 卡斯巴住宅 · 黃昏露臺 | 無頂露臺的低圓金屬茶盤與兩個小矮凳，灰泥階座、遠處土紅城牆與飛鳥 | 銀灰虎斑貓低伏在寬階座上，前腳收在身下，抬頭專注看遠處小鳥 |
| 21:00 | 傑馬夫納廣場旁 · 小吃店收拾前 | 左側實用金屬料理檯、右側塑膠小凳與餐盤，前方開放廣場、燈泡和蒸氣 | 薑黃長毛貓站在乾燥石階上，身體朝外、回頭看店裡，四腳和蓬鬆尾巴完整可見 |

## 地方參考與藝術化處理

庭院、老城、市集、花園與地標的地方參考：
- [Moroccan National Tourism Office: Marrakech](https://www.visitmorocco.com/en/travel/marrakesh)
- [Moroccan National Tourism Office: Medina in Marrakech](https://www.visitmorocco.com/en/travel/marrakech/medina)

住宅、店家與觀看位置為藝術化生活想像，不代表特定住家、營業場所或可實際進入的視角；沒有把馬若雷勒花園畫成住家。貓靜態畫入場景，後續環境動畫應依各景室內外邊界另行量測遮罩。

## 共用提示詞

```text
Use case: illustration-story. Asset: ONE finished native PORTRAIT 8:9 hand-painted illustration, ideally 1024x1152, for half of a 16:9 dual-city clock. Marrakech, Morocco, contemporary everyday life. Cohesive delicate gouache and watercolor, warm fine pencil outlines, visible soft paper grain, convincing human-scale perspective, restrained natural colors, charming observational detail. A beautifully drawn lived-in place, not a tourist poster or luxury hotel. This particular scene must use its own floor plan, furniture, ground materials, practical objects and cat position. Do not repeat a European reading-room setup, sofa-window-desk composition, coffee-table foreground, identical arched window, or generic ornate Moroccan decoration pack. Include ONE small anatomically believable full-body painted cat with complete tail, grounded contact shadow and the same painted texture as surroundings; no sticker/cartoon face, no humanlike pose. Keep the entire cat safely inside central x20-80%, y48-77%, no cat at bottom edge. Keep important architectural feature whole inside x15-85%, y18-48%. Top 10% visually quiet; bottom 18% simple floor/paving, usable for UI, not blank white. Full-bleed single image, NO collage, border, lettering, readable signage, numbers, clock, labels, UI, watermark. NO painted rain streaks, weather will be animated separately. Spatial storytelling and light matter more than decorative clutter. Scene-specific direction follows:
```

## midnight · 庭院的水聲

- 原圖：`midnight.png`
- 時段：02:00
- 生活空間：老城住宅 · 夜間內庭院
- 貓咪：深灰貓蜷成一圈，睡在編織椅上，尾巴環住身體

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
02:00, a modest medina family riad courtyard at night, viewed obliquely from a low shaded CORNER, not a symmetrical palace arch. Upper middle simple two-story pale warm-gray lime-plaster walls around a small open square of navy sky, one wooden gallery and one dim everyday household doorway. A small RECTANGULAR green-and-white zellige basin sits middle-RIGHT, quiet water reflecting a single warm wall light. A plain palm-woven low armchair stands middle-LEFT beside a terracotta watering jug and a pair of slippers; NO table, sofa or ornate hanging lamps. ONE charcoal-gray cat CURLED into a compact sleeping circle on the woven chair seat, complete tail wrapped around its body, entire chair-seat/cat around y63%, warm subdued edge light. Worn matte stone floor leads diagonally through the lower frame; one orange-tree branch, only a few irregular tiles, intimate domestic hush, not lavish tourism. Muted midnight indigo, chalk plaster, deep green water, gentle amber light.
```

## dawn · 衣服還帶著晨風

- 原圖：`dawn.png`
- 時段：06:00
- 生活空間：老城屋頂 · 晾衣與清晨
- 貓咪：橘白貓沿著寬矮牆走，四肢有自然步幅、尾巴向上彎

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
06:00, an ordinary flat residential utility ROOFTOP in Marrakech at peach-blue dawn. A diagonal faded terracotta parapet crosses the mid-foreground, a narrow utilitarian stair descends on the RIGHT; on LEFT a low clothesline holds two plain cotton shirts and a towel, with a pale blue plastic washing basin and clothespin tin resting on steps. Open upper-middle skyline of low pink medina houses, with one modest COMPLETE recognizable square Koutoubia minaret and its entire finial inside the central upper-middle, not giant and not cropped. ONE orange-and-white cat WALKING in profile along the BROAD safe parapet, natural alternating stride and gently raised curved tail, all paws and full tail centrally visible around y62%. Show breadth and sturdiness of ledge, no balancing stunt. Chalky roof cement, chipped plaster, no plants in fancy pots, tea table, rug or lounge furniture. Cool morning air, first golden strip on laundry, useful home space, asymmetric open composition.
```

## breakfast · 麵包剛出爐

- 原圖：`breakfast.png`
- 時段：08:00
- 生活空間：老城巷口 · 鄰里麵包店
- 貓咪：黑白貓端坐在寬石門檻，前腳併攏，尾巴放在身旁

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
08:00 at a small working neighborhood BAKERY opening onto a narrow Marrakech medina lane. View diagonally from the entrance, NOT a framed window: LEFT a simple masonry bread oven and practical dark metal rack of round khobz flatbreads, flour-dusted wooden peel leaned against wall, flour sack folded closed and a checked clean dough cloth. Center upper-middle a complete modest weathered stone arch spanning the lane, faded ochre house fronts beyond. Foreground is a broad pale STONE doorstep and simple tan paving; one plain wicker bread basket sits to the RIGHT, no café seating, teacup, brass lamp or decorative lantern. ONE black-and-white tuxedo cat SITTING upright with front paws together on the wide doorstep around x61%, y64%, full relaxed tail laid alongside it; alert but natural small face, watching bread come out. Morning sun enters diagonally from right, warm oven glow on left, flour traces and lightly scuffed threshold show real daily use. Quiet bakery between customers, no people, no readable signs.
```

## morning · 紙箱裡的小幫手

- 原圖：`morning.png`
- 時段：10:30
- 生活空間：工匠街 · 皮件修補工作間
- 貓咪：三花貓蹲在低淺紙箱裡，頭與兩隻前腳探出箱沿，後身及尾巴可見

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
10:30 in a tiny contemporary Marrakech leather-repair artisan WORKSHOP off a medina souk lane, simple working space not souvenir display. Distinct layout: narrow battered beech WORKBENCH along RIGHT wall with leather offcuts, two shoe lasts, an awl and hand tools on a plain back wall peg rail. LEFT a pair of open weathered cedar doors reveal a small strip of shaded souk lane and humble clay-pink walls, not a grand arch or large window. A low shallow reused cardboard tray sits centrally on cement floor at y63%, ONE small CALICO cat crouched INSIDE the low tray, head and two front paws peeking over front lip, back and complete tail visible resting within/over the low tray; cat contained but anatomy legible, curious ordinary cat with no oversized eyes. A pair of repaired plain leather slippers lies off to one side, parcels tied with string. Worn lime plaster, dull iron stool tucked under bench, cool stone-gray cement, blue reflected shade with a narrow warm sun stripe. No rugs, sofa, chandelier, flowers or tea setup.
```

## noon · 午飯先放涼

- 原圖：`noon.png`
- 時段：13:00
- 生活空間：住宅餐角 · 陰影裡的午休
- 貓咪：奶油色短毛貓側躺在涼花磚上，後腳放鬆伸展，頭微微抬起

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
13:00 in an ordinary Marrakech family home's shaded DINING ALCOVE beside a small open kitchen. Seen from across the room with horizontal low architectural lines, no centered arch/window and no palace interior. LEFT a low plain rectangular eating tray on a short stand beside two flat woven floor cushions, one everyday clay tagine pot, two used simple ceramic bowls and bread basket. RIGHT a compact utilitarian kitchen niche with enamel sink, folded dish cloth and small pale cupboard, not a café. Upper-middle open straight-edged doorway to a tiny sunlit household patio with simple limewashed wall and modest carved cedar door inspired by local courtyard craft, no invented distant landmark. Worn muted cream-and-olive small tiles, matte peach plaster, a hard-edged trapezoid of white noon sun stops before the cool interior. ONE cream shorthaired cat LYING fully on its SIDE on the cool tile around x60%, y65%, back legs loosely extended and head slightly lifted, complete tail alongside, believable weight/contact shadow. Bottom paving quiet, no busy rug, no ornate hanging lanterns, practical used home.
```

## afternoon · 藍牆下伸個懶腰

- 原圖：`afternoon.png`
- 時段：15:30
- 生活空間：馬若雷勒花園意象 · 竹影小徑
- 貓咪：棕虎斑貓在低石臺伸懶腰，前腿向前伸、臀部抬高、尾巴自然延伸

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
15:30, an artistically imagined quiet garden corner inspired by Marrakech's JARDIN MAJORELLE, outdoors, not a house window view. Upper middle a complete modest cobalt-blue rectilinear garden pavilion facade with one small ochre-yellow door, all essential roofline within central safe zone, layered bamboo and palms around it. A curved tan-gravel path enters from lower LEFT and bends behind a low warm pale-STONE plinth in central mid-foreground; cactus beds, one simple blue ceramic planter to the far right, NO table, bench, tea, lamps or decorative home furniture. ONE brown striped tabby cat performing a natural FORWARD STRETCH on the wide stone plinth around x46%, y63%, front paws extended, chest low and hindquarters raised, all four limbs and complete relaxed tail visible, anatomically realistic cat. Bamboo dappled shadows cast diagonally over dusty path and plinth, afternoon ochre light against vivid but softly painted cobalt and green; no lettering/signage or visitors. Garden remains human scale, not a giant tropical jungle or mosaic collage.
```

## sunset · 薄荷茶與最後一道光

- 原圖：`sunset.png`
- 時段：18:00
- 生活空間：卡斯巴住宅 · 黃昏露臺
- 貓咪：銀灰虎斑貓低伏在寬階座上，前腳收在身下，抬頭專注看遠處小鳥

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
18:00 golden-pink sunset on a modest residential TEA TERRACE in Marrakech's Kasbah, open horizon, no window frame, no laundry or utility stairs. RIGHT foreground one very LOW ROUND dark metal tea tray on short folding legs, silver-colored plain mint-tea pot and two small clear tea glasses with mint leaves; two small woven square stools with no backs placed at different angles, not a couch or café table. LEFT central broad plaster STEP-SEAT supports ONE silver-gray tabby cat in a low alert CROUCH, paws tucked beneath chest, head angled gently UP watching two tiny distant birds, tail curled alongside the body, whole cat around x39%, y63%. Upper-middle distant terracotta battlements inspired by EL BADI palace, a few tiny stork silhouettes, modest low medina roofline and pale rose sky; keep complete skyline safely away from top/edges, not a giant fantasy palace. Rough pink tadelakt-like plaster, small plain clay saucer, one unrolled reed mat partly beneath stools. Warm late sun rakes walls, long soft shadows, lived-in tea pause, spacious diagonal layout distinct from dawn roof.
```

## evening · 廣場邊的晚飯

- 原圖：`evening.png`
- 時段：21:00
- 生活空間：傑馬夫納廣場旁 · 小吃店收拾前
- 貓咪：薑黃長毛貓站在乾燥石階上，身體朝外、回頭看店裡，四腳和蓬鬆尾巴完整可見

實際送給內建 imagegen 的內容為「共用提示詞＋下列該景提示詞」。

```text
21:00, a modest open-front food stall at the EDGE of JEMAA EL-FNA in Marrakech, warm practical bare electric bulbs and cool blue night beyond, quiet pause before tidying. View from a slightly elevated stall threshold, LEFT a rectangular stainless-steel cooking counter with a plain soup pot and orderly bowls, a folded cleaning cloth and ladle. RIGHT two short plain green plastic stools and a small stack of simple plates, no lounge furniture, tea tray, ornate lanterns, arch window or repeated café composition. Center upper-middle open view across a modest night-square with several distant warm food-stall lights and a complete small recognizable Koutoubia minaret set far beyond, full finial not cropped. ONE ginger long-haired cat STANDING on all four paws on the broad dry stone step centrally at y63%, body pointing toward square but head TURNED BACK toward the shop, complete fluffy tail curved gently down and sideways entirely inside image, believable longhair rather than cartoon. Subtle soft steam near cooking pot, worn gray paving bottom quiet, practical hanging wire light, no crowds or readable signs. Warm amber on metal contrasted with dusky indigo sky, lived-in ordinary dinner place, not lavish restaurant.
```
