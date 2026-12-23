# 墨西哥城八景 · 完整提示詞與空間設計

使用內建 imagegen，每景各生成一張新的原生直式插畫，以文字統一水彩、不透明水彩、細鉛筆與紙紋，不套用既有城市的房間構圖。早期 `artwork/originals/mexicocity-*` 橫式圖保持原樣。

本輪交付原圖與獨立小樣，未在這輪修改正式播放器、提交或部署。其他 Agent 的整合狀態以目前原始碼與發布紀錄為準。

## 八種生活空間

| 時段 | 地點 | 格局與生活物件 | 貓咪姿態 |
|---|---|---|---|
| 02:00 | 老城住宅意象 · 夜間共用小院 | 墨西哥粉與石灰白牆、外廊鐵梯、寬低階座、家門暖燈與簡單鑰匙掛鉤，無餐桌或沙發 | 巧克力棕短毛貓坐在寬低階上，抬起一隻前腳洗臉，完整尾巴沿階面放著 |
| 06:00 | Xochimilco 意象 · 菜園小碼頭 | 低木碼頭、土徑與菜畦、青菜木箱、窄工作小舟和柳樹，清晨薄霧水面 | 黑白貓醒著縮成麵包狀，趴在低木箱的摺布上，耳朵立著，尾巴貼在身旁 |
| 08:00 | 街坊意象 · 清晨 Tortillería | 實用不鏽鋼玉米餅機、淺黃小瓷磚、外帶紙袋和小門檻，側開鐵閘與街坊晨光 | 銀灰長毛貓伏低身體，探頭聞門檻邊空紙袋的開口，四腳踏穩，尾巴完整伸在旁邊 |
| 10:30 | Coyoacán 意象 · 小型裝訂工作間 | 側邊木工作檯、紙疊與小書壓、深紅層架、青綠窄門與火山石地，門外樹蔭小街 | 黑貓半蹲在地面，用一隻前腳輕撥鬆開的棉裝訂線，其他腳踏穩，尾巴自然彎向後方 |
| 13:00 | 住家意象 · 午間洗衣小庭院 | 實用水泥洗衣槽、局部綠釉磚、米白與陶紅牆、洗衣桶和寬磚地，沒有餐桌或噴泉 | 奶油橘短毛貓四腳踏穩，低頭喝淺陶水碗裡的水，完整尾巴自然伸在旁邊 |
| 15:30 | Santa María la Ribera 住家意象 · 午後小客廳 | 單張棕皮編木 Equipal 椅、低唱片櫃、偏側長方窗與奶油紅小地磚，沒有茶几沙發組 | 藍灰長毛貓側蜷在寬皮椅上睡覺，一隻前腳垂過椅緣，蓬鬆尾巴完整留在座面 |
| 18:00 | Alameda Central 意象 · 黃昏公園步道 | 斜向寬石步道、黑鐵公園椅、樹影與帆布袋，遠處完整美術宮屋頂與立面 | 三花貓斜向走過寬步道，前後腳自然交替，尾巴低低伸在身後，微微看向前方 |
| 21:00 | 街坊意象 · 夜間街角 Taco 車 | 獨立小餐車放在中後景、低門檻與膠凳在前景側邊，暖燈、薄蒸氣與夜間街口 | 薑黃短毛貓在寬門檻上翻肚放鬆，前腳鬆彎、後腳一收一伸，尾巴完整攤在旁邊 |

## 地方參考與藝術化處理

以運河菜園、街坊商店、共用住宅、家居與公園作為地方素材。下列官方來源提供地區與建築參考；住家、店家、工作間、碼頭角落及觀看位置為藝術化想像，不是特定場所現況記錄。畫中時段與天色是美術示意，獨立小樣沒有接即時氣象。圖說可依成圖調整，英文原始生成提示詞保留。
- [Mexico City tourism: Coyoacán and Xochimilco](https://mexicocity.cdmx.gob.mx/category/coyoacan-imperdibles/)
- [Mexico City tourism: Xochimilco](https://mexicocity.cdmx.gob.mx/locations/xochimilco/)
- [Mexico City tourism: Area guides](https://www.mexicocity.cdmx.gob.mx/e/guias-completas-de-rutas-de-la-ciudad-de-mexico/)

## 共用提示詞

```text
Use case: illustration-story. Asset: ONE new finished native PORTRAIT 8:9 illustration, ideally 1024x1152, for half of a 16:9 dual-city clock. MEXICO CITY, MEXICO, ordinary contemporary local life. Cohesive hand-painted watercolor and opaque gouache, delicate warm pencil edges, fine paper grain, believable human-scale perspective, restrained luminous natural colors and specific material texture. Quietly lived-in place, not tourism poster, luxury hotel or themed Mexican restaurant. Each scene MUST use its own floor plan, camera direction, foreground heights, practical furniture and floor material. Do not reuse a European reading room, giant centered window, sofa plus rustic coffee table, brass lamp or identical stall-left/table-right layout. ONE small anatomically natural painted full-body CAT with complete tail, correct limbs, natural eyes, coherent fur brushwork and grounded contact shadow, same paint/light as environment. Not a photograph cutout, sticker or humanlike cartoon. Follow this scene's specific cat action. Entire cat including tail must fit central x20-80%, y48-76%, away from all edges and bottom clock area; about 20-30% of image width. Any key landmark, boat or skyline modest and complete inside x15-85%, y18-46%, no cut-off dome or tower. Top 10% visually quiet for a small label; bottom 18% simple fully painted floor/paving, not blank white. Full-bleed single image, no collage, border, panel, readable words, invented lettering, numbers, brand logo, clock, UI or watermark. No painted rain streaks or raindrop overlay; weather may be animated separately. NO default sombreros, skulls, Day-of-the-Dead decorations, festival flags, mariachi costume, giant cacti or Frida portraits. Mexico City daily life through useful space, light and materials, not cultural decoration packs. Scene-specific direction follows:
```

## midnight · 小院留一盞燈，先洗個臉

- 原圖：`midnight.png`
- 時段：02:00
- 生活空間：老城住宅意象 · 夜間共用小院
- 貓咪：巧克力棕短毛貓坐在寬低階上，抬起一隻前腳洗臉，完整尾巴沿階面放著

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
02:00 in a modest artistically imagined MEXICO CITY VECINDAD shared residential courtyard, oblique view across a broad low stone entry STEP. LEFT a simple salmon/mexican-pink stucco wall with plain cream apartment door and a small practical amber wall bulb, RIGHT white limewashed upper gallery and narrow dark-green iron stair, a little midnight indigo sky upper-middle. One ordinary reusable grocery tote on a hook, plain key dish inside partly open doorway, low volcanic-stone planter with one modest leafy plant. NO fountain, dining table, sofa, bicycle, decorative hanging lights or palace arches. ONE small CHOCOLATE-BROWN shorthaired cat SITTING naturally on the wide central low step at x48%, y63%, grooming its cheek with ONE raised front paw, other paw supporting weight, whole body and complete tail resting along step visible. Quiet matte gray volcanic-stone lower paving, warm humble home light against cool navy night, clean useful shared home, not crumbling themed courtyard or luxurious riad. Bottom 18% simple complete paving.
```

## dawn · 菜還帶著露水，運河先醒了

- 原圖：`dawn.png`
- 時段：06:00
- 生活空間：Xochimilco 意象 · 菜園小碼頭
- 貓咪：黑白貓醒著縮成麵包狀，趴在低木箱的摺布上，耳朵立著，尾巴貼在身旁

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
06:00 on a tiny working CHINAMPA farm landing inspired by XOCHIMILCO, quiet agricultural canal rather than a tourist party boat or seaport. Low wide weathered WOODEN landing boards meet a simple earth path, raised rows of leafy vegetables, narrow still canal upper-middle and tall slender willow-like ahuejote trees behind in pale peach-blue mist. One modest plain narrow flat-bottom working canoe moored across water, completely visible, no decorated floral arch, no writing. LEFT a few low wooden crates of freshly harvested chard and lettuce, one small folded plain cotton cloth on a broad LOW empty crate centrally. ONE small BLACK-AND-WHITE cat awake in a compact LOAF on that cloth at x48%, y63%, natural attentive ears and complete tail snug beside body, safely back from water. No fishing net, ocean, mountains invented giantly, café furniture or luxury garden gazebo. Cool green-blue dawn reflection and first warm edge on leaves, practical food-growing place with human-scale textures. Bottom clear earth and dry landing boards.
```

## breakfast · 玉米餅剛好，紙袋也有點香

- 原圖：`breakfast.png`
- 時段：08:00
- 生活空間：街坊意象 · 清晨 Tortillería
- 貓咪：銀灰長毛貓伏低身體，探頭聞門檻邊空紙袋的開口，四腳踏穩，尾巴完整伸在旁邊

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
08:00 at a small everyday MEXICO CITY TORTILLERIA seen obliquely from its open side entrance. BACK-LEFT a compact practical stainless corn-tortilla roller/conveyor and a small stack of realistic thin CORN TORTILLAS on a plain cloth, not pancakes or European bread. RIGHT simple pale-yellow small ceramic counter and one folded clean towel, half-open plain metal shutter at side, no readable shop sign or price cards. Broad dry low stone threshold central foreground, plain EMPTY brown paper takeaway bag open beside it, far from working food counter. Upper-middle a modest patch of ordinary low pastel neighborhood facades and first morning street light, one delivery bicycle secondary. ONE small SILVER-GRAY LONGHAIRED cat crouching with all paws grounded at x49%, y64%, head extended to gently SNIFF the empty paper bag rim, face partly visible in profile, full tail lying to side and full body unobscured. Warm tortilla shop light and cool street shade, cream-gray utilitarian tiled floor below, no sofa, teapot, ornate arch or café table.
```

## morning · 裝訂線鬆了，讓牠幫忙看看

- 原圖：`morning.png`
- 時段：10:30
- 生活空間：Coyoacán 意象 · 小型裝訂工作間
- 貓咪：黑貓半蹲在地面，用一隻前腳輕撥鬆開的棉裝訂線，其他腳踏穩，尾巴自然彎向後方

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
10:30 in a modest COYOACAN-inspired neighborhood BOOKBINDING workshop, not a European reading study. LEFT a long narrow useful timber work surface with small stacks of blank paper, plain cloth book covers and a compact manual book press, BACK a muted deep-red simple metal shelf of unlettered books; RIGHT a narrow teal-painted straight door opens onto a short tree-shaded cobbled neighborhood lane with one complete modest cream church bell-tower shape secondary in upper-middle. Matte dark gray VOLCANIC STONE floor, a low plain wooden stool centrally, a loose short length of cotton BINDING CORD lies on the clear dry floor away from tools. ONE small solid BLACK cat in a natural playful HALF-CROUCH at x48%, y63%, ONE front paw reaching to lightly tap the loose cotton cord, other paws grounded, whole body and complete relaxed tail visible, no humanlike work pose. Warm reflected tree light, useful careful craft setting, no coffee cups, brass desk lamp, large armchair, Frida portrait, skulls or decorative flags. Quiet lower stone floor, no readable book spines or papers.
```

## noon · 院子裡的涼水，先喝一口

- 原圖：`noon.png`
- 時段：13:00
- 生活空間：住家意象 · 午間洗衣小庭院
- 貓咪：奶油橘短毛貓四腳踏穩，低頭喝淺陶水碗裡的水，完整尾巴自然伸在旁邊

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
13:00 in an ordinary Mexico City family's small open-air LAUNDRY PATIO, distinct utilitarian domestic layout. LEFT a built-in simple CONCRETE PILA washing basin with small patch of muted green glazed tile backsplash and a practical tap, galvanized wash bucket and neatly folded cloth, RIGHT cream and terracotta-red limewashed walls with plain rear door and a narrow strip of simple iron upper gallery. Broad matte clay-brick floor in partly shaded center, hard-edged tropical-highland noon sunlight falls ONLY across one side, no ornamental fountain, restaurant dining table, garden bench or clutter of flowerpots. ONE small CREAM-AND-PALE-GINGER shorthaired cat STANDING naturally on all four paws at x50%, y64%, head lowered to DRINK from a shallow plain earthenware WATER BOWL on dry shaded brick, full body, natural neck bend and complete tail extending gently alongside visible, a tiny suggestion of tongue allowed but not cartoon. Cool household shade, quiet useful washing place, one modest citrus branch high in corner secondary. Bottom 18% clear quiet brick paving, not water splashing or painted rain.
```

## afternoon · 窗開一半，午後留給貓

- 原圖：`afternoon.png`
- 時段：15:30
- 生活空間：Santa María la Ribera 住家意象 · 午後小客廳
- 貓咪：藍灰長毛貓側蜷在寬皮椅上睡覺，一隻前腳垂過椅緣，蓬鬆尾巴完整留在座面

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
15:30 in a modest contemporary Mexico City apartment LIVING CORNER inspired by SANTA MARIA LA RIBERA. One broad low brown leather-and-woven-wood EQUIPAL-style barrel chair occupies middle-RIGHT, realistically sturdy and wide enough to curl on; LEFT a simple low midcentury walnut record cabinet and one unbranded compact record player, a few plain unlettered record sleeves tucked away. Cream wall with small muted turquoise doorway, worn small CREAM-AND-RUSSET ceramic floor tiles, NO sofa, coffee table, reading desk or brass lamp. Off-center upper-middle modest rectangular partly open window shows leafy neighborhood roofline and a small complete distant Moorish-Kiosk-style colorful roof suggestion, secondary and not giant postcard or palace. ONE small BLUE-GRAY LONGHAIRED cat asleep SIDE-CURLED on broad equipal seat at x58%, y62%, one front paw loosely dangling over edge, entire fluffy tail on seat and all body supported, relaxed natural face. Soft dappled afternoon light, everyday quiet home, not a staged ethnic furniture showroom, no skull, sombrero, festival flags or decorative cactus pack. Bottom floor clear.
```

## sunset · 穿過公園，晚霞剛好同行

- 原圖：`sunset.png`
- 時段：18:00
- 生活空間：Alameda Central 意象 · 黃昏公園步道
- 貓咪：三花貓斜向走過寬步道，前後腳自然交替，尾巴低低伸在身後，微微看向前方

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
18:00 on an ALAMEDA CENTRAL park walk in Mexico City, airy diagonal promenade composition with mature trees to sides and broad warm pale stone paving. Upper-middle a COMPLETE modest recognizable PALACIO DE BELLAS ARTES, full cream facade width and entire orange-gold dome safely inside x18-82%, y20-45%; building distant enough that neither side nor top is cropped, important instruction. One plain black cast-iron slat park bench off to LEFT with a simple canvas shopping bag, no cafe table or giant tourist statue. ONE small CALICO cat WALKING naturally in gentle three-quarter diagonal across the broad central dry path toward viewer around x50%, y65%, all four paws and complete relaxed low tail visible, head looking slightly forward rather than exaggerated smile. Soft pink-peach evening sky, long leafy shadows and cool foliage against warm dome, a few tiny distant walkers optional and secondary. No banners, readable signs, letras, giant cacti, festival skulls or fake skyline. Lower 18% quiet full stone path, not cat cropped by frame.
```

## evening · Taco 車還亮著，今晚先躺平

- 原圖：`evening.png`
- 時段：21:00
- 生活空間：街坊意象 · 夜間街角 Taco 車
- 貓咪：薑黃短毛貓在寬門檻上翻肚放鬆，前腳鬆彎、後腳一收一伸，尾巴完整攤在旁邊

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
21:00 beside a small ordinary MEXICO CITY street-corner TACO CART, view ALONG the street in three-quarter perspective, NOT the repeated counter-left/tables-right under-awning restaurant layout. A compact freestanding stainless cart stands CENTER-BACK at upper middle, one practical warm bare bulb, small griddle with a few tortillas and a modest al-pastor vertical spit with tiny pineapple cap secondary, no readable branding or signs. Two tiny neighbors with backs turned waiting at cart optional, no identifiable faces. Foreground RIGHT a very broad dry low shop DOORSTEP under a simple shallow metal rain hood, two plain white plastic stools farther LEFT and a stack of empty clean crates, quiet charcoal-gray volcanic-stone sidewalk. ONE small GINGER SHORTHAIR cat relaxing BELLY-UP on the broad DRY central-right doorstep at x56%, y64%, exactly four natural limbs, front paws loosely bent, one hind leg tucked and one extended, head resting sideways, complete relaxed tail visible, believable weight on stone, no anthropomorphic pose. Warm cart glow and deep cool indigo night, a little soft cooking steam far back, subtle street-light reflections outside dry doorstep. No skulls, sombreros, party flags, lavish neon letters, restaurant sofa or giant landmark. Bottom paving quiet and complete.
```
