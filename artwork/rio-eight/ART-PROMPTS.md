# 里約熱內盧八景 · 完整提示詞與空間設計

使用內建 imagegen，每景各一張原生直式新圖，以文字統一水彩、不透明水彩、細鉛筆與紙紋。沒有使用舊客廳作構圖參考；歷史 `artwork/originals/riodejaneiro-*` 橫式圖保持原樣。

本輪交付八景原圖與獨立預覽，未在這輪修改正式播放器、提交或部署；其他 Agent 的整合進度以目前原始碼與發布紀錄為準。

## 八種生活空間

| 時段 | 地點 | 格局與生活物件 | 貓咪姿態 |
|---|---|---|---|
| 02:00 | Botafogo 住家意象 · 夜間小玄關 | 斜向窄玄關、藍灰金屬格柵門、低鞋架、磨石子地與淺藤籃；遠處小小基督像 | 黑貓蜷在淺藤籃裡睡覺，尾巴繞著身體，頭枕在前腳上 |
| 06:00 | Urca 漁港意象 · 清晨理網的岸邊 | 低視角寬混凝土岸臺、小漁船、藍色捲網與纜繩，遠山與平靜海灣 | 灰白貓低伏在寬岸臺，前腳踏穩，伸長脖子向下看水面，尾巴沿地面放著 |
| 08:00 | 街坊露天市集意象 · 清晨水果攤 | 斜向木箱疊架、條紋帆布棚、香蕉木瓜芒果、塑膠小凳與水泥走道 | 橘白貓從攤位間走過，四腳有自然步幅，尾巴向上輕彎 |
| 10:30 | Santa Teresa 意象 · 半戶外陶藝工作間 | L 形矮工作檯、半戶外側院、紅色金屬層架、濕陶碗與赤陶地磚；門外山坡小街 | 三花貓坐在矮臺邊的乾布墊上，舉起一隻前腳洗臉，尾巴平放在旁邊 |
| 13:00 | 住家意象 · 午後通風的小客廳 | 側開百葉木門、素棉吊床、電風扇、局部通風磚與綠色磨光水泥地；無茶几沙發組 | 奶油色短毛貓側躺在涼水泥地，前腳鬆鬆伸開，後腿放鬆，尾巴完整留在旁邊 |
| 15:30 | 街坊意象 · 雨後的候車亭 | 透明頂棚、淡藍金屬長椅、斜向街道與路面積水，背後樹蔭與山坡房屋 | 銀灰虎斑縮著四腳坐成麵包狀，耳朵立著，尾巴貼著身體，留在乾燥座面上 |
| 18:00 | Copacabana 海邊意象 · 收攤前的小亭 | 側邊小攤櫃、椰子與冷藏箱、綁起的陽傘、黑白波浪步道，遠處海灣山形 | 棕虎斑在步道上伸懶腰，前腿向前探，臀部抬高，尾巴自然彎向側面 |
| 21:00 | 街坊意象 · 夜間小球場外 | 低混凝土看臺、藍色鐵網、球場白線與小球門，運動袋與水瓶，住宅暖窗 | 薑黃長毛貓四腳站在寬看臺上，身體朝向球場，回頭看向觀者，蓬鬆尾巴完整可見 |

## 地方參考與藝術化處理

以里約的海灣、坡地街區、市集、通風住家、公共候車亭與街坊活動建立生活感。下列來源提供地方素材；室內、店家、球場與觀看位置均為藝術化想像，非特定場所現況記錄。Copacabana 為海邊晚霞，不把落日畫成沉入東向海面的地理錯誤。
- [Riotur: Mureta da Urca](https://www.riotur.rio/o-que-fazer/mureta-da-urca)
- [Riotur: Santa Teresa](https://www.riotur.rio/en/neighborhoods/santa-teresa)
- [Riotur: Rio pocket guide](https://riotur.rio/wp-content/uploads/2024/04/pocket-guide-riotur.pdf)

## 共用提示詞

```text
Use case: illustration-story. Asset: ONE new finished native PORTRAIT 8:9 illustration, ideally 1024x1152, designed for half of a 16:9 dual-city clock. RIO DE JANEIRO, BRAZIL, contemporary everyday neighborhood life. Cohesive hand-painted watercolor and opaque gouache, fine warm pencil edges and delicate paper grain, convincing perspective, restrained but luminous tropical colors, observed details and natural material texture. Local daily life and a specific spatial layout, not a souvenir postcard or luxury resort. This scene MUST have its own floor plan, practical furniture, foreground heights, floor material and camera direction. Do not reuse a European reading room, giant centered arched window, rustic coffee table plus sofa, brass lamp or identical tiled cafe. ONE small anatomically believable painted full-body CAT, its complete tail included, coherent fur brushwork/light and grounded contact shadow, not a photo cutout or cartoon sticker. Follow this particular scene's unique cat pose. Keep ENTIRE cat well inside x22-78%, y49-75%, away from edges and bottom clock area, about 18-25% of picture width. Keep key landmark or landscape modest and fully inside x15-85%, y18-46%, no cut-off summits or spires. Top 10% calm enough for a small label; bottom 18% quiet fully painted floor/paving, not blank white. One full-bleed image, NO collage, split panel, border, text, readable signs, letters, numbers, logos, clocks, UI or watermark. No painted rain streaks, raindrop overlay or motion trails; weather can be animated separately. Human-scale everyday space, clean enough to function and gently lived-in, not generic exotic decor, not all crumbling buildings. Scene-specific direction follows:
```

## midnight · 門口留著一點暖光

- 原圖：`midnight.png`
- 時段：02:00
- 生活空間：Botafogo 住家意象 · 夜間小玄關
- 貓咪：黑貓蜷在淺藤籃裡睡覺，尾巴繞著身體，頭枕在前腳上

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
02:00 in an ordinary contemporary BOTAFOGO apartment's small ENTRY VESTIBULE, oblique view across a narrow trapezoid of clean pale terrazzo floor, not a living room. RIGHT a simple blue-gray painted STEEL security grille door and a narrow low practical shoe rack with plain sneakers and flip-flops; LEFT warm off-white plaster wall and a small amber recessed doorway light, a reusable tote hanging on a hook. Upper-middle a modest open rectangular ventilation opening beyond a tiny service balcony gives a distant dark CORCOVADO ridge with a very SMALL complete softly lit CHRIST THE REDEEMER silhouette on the summit, all mountain summit safely central, not a giant statue dominating window. ONE small BLACK cat CURLED ASLEEP in a shallow round woven PALM basket on floor at x47%, y64%, full curled body and complete tail wrapped around it, head tucked on forepaws, softly readable warm fur edge. No table, sofa, decorative rugs, ornate arch, wood desk, fan or hammock in this scene. Quiet complete terrazzo foreground, midnight indigo outside and simple welcoming domestic light.
```

## dawn · 小船先醒，海灣還很輕

- 原圖：`dawn.png`
- 時段：06:00
- 生活空間：Urca 漁港意象 · 清晨理網的岸邊
- 貓咪：灰白貓低伏在寬岸臺，前腳踏穩，伸長脖子向下看水面，尾巴沿地面放著

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
06:00 on a broad DRY concrete working QUAY inspired by URCA's small fishing waterfront, low eye-level view, wide horizontal ledges rather than tall railing or house window. Upper-middle calm blue-gray GUANABARA bay, two modest small painted wooden fishing boats moored nearby, a complete modest rounded SUGARLOAF-style granite peak and green ridge beyond under pale peach dawn. Middle LEFT a carefully coiled blue fishing net, short rope coil and a plain plastic crate, equipment visibly used, no decorative baskets, fish laid out or cafe furniture. ONE small gray-and-white cat in a LOW alert CROUCH on the broad SAFE central quay surface at x50%, y63%, all paws on dry concrete well back from water, neck gently extended DOWN looking toward water below, complete relaxed tail lying along concrete, full body legible. A boat bow occupies far right middle, not crossing cat. Subtle cool sky reflection, first peach edge on hull, quiet practical fishing place, not a giant yacht marina. Bottom 18% quiet concrete, no waves splashing over cat and no text on boat.
```

## breakfast · 水果攤把早晨擺好了

- 原圖：`breakfast.png`
- 時段：08:00
- 生活空間：街坊露天市集意象 · 清晨水果攤
- 貓咪：橘白貓從攤位間走過，四腳有自然步幅，尾巴向上輕彎

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
08:00 at an ordinary Rio neighborhood open-air FRUIT MARKET stall, diagonal aisle view, NOT an indoor cafe or bakery window. LEFT stepped practical wooden produce CRATES with ripe PAPAYA, mangoes and small banana bunches, RIGHT a simple green plastic stool and stacked empty gray produce boxes; a modest green-and-cream striped CANVAS canopy provides shade across upper-left, full stall feels locally used rather than decorative abundance. Upper-middle open gap toward a sunlit neighborhood street with simple low pastel facades and a distant soft green hill, no need for postcard landmark. ONE small orange-and-white cat WALKING in clear profile through the wide central dry cement AISLE at x49%, y64%, natural alternating stride, head gently forward and complete tail softly curved upward, all four paws visible and no fruit crates blocking body. Gentle morning gold on fruit edges, cool canopy shade on plain gray floor, one folded cleaning cloth and reused empty crate imply opening time. No readable price cards, letters, logos, oversized fruit, teacups, brass lamp, fancy dining table or street tram. Lower floor simple and complete.
```

## morning · 陶土還濕，先洗一把臉

- 原圖：`morning.png`
- 時段：10:30
- 生活空間：Santa Teresa 意象 · 半戶外陶藝工作間
- 貓咪：三花貓坐在矮臺邊的乾布墊上，舉起一隻前腳洗臉，尾巴平放在旁邊

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
10:30 in a modest working CERAMICS STUDIO inspired by RIO SANTA TERESA, a semi-open SIDE VERANDAH with white plaster wall and red-painted simple metal shelving, not a woodworking desk or European study. Distinct L-SHAPED LOW cement work surface on LEFT and back wall holds several small plain unglazed CLAY bowls, one damp cloth, a sponge and a small bucket; raw terracotta floor pavers, a short broad step at center. RIGHT the side courtyard opens diagonally to a leafy hillside lane and one humble old tiled facade, sky small in upper middle, no giant centered arched window or tram. ONE small CALICO cat SITTING on a plain dry folded cotton pad on the broad center step around x53%, y63%, naturally GROOMING cheek with ONE raised front paw, other front paw supporting body, hindquarters and complete tail visible resting beside it. Late morning leafy shade, soft warm reflection from clay floor, airy artist's workplace with useful objects and space for moving. No fancy tea service, sofa, brass lamp, exposed hazardous clutter, readable labels or tourism souvenirs. Keep central lower 18% simple terracotta pavers.
```

## noon · 吊床空著，涼地板剛剛好

- 原圖：`noon.png`
- 時段：13:00
- 生活空間：住家意象 · 午後通風的小客廳
- 貓咪：奶油色短毛貓側躺在涼水泥地，前腳鬆鬆伸開，後腿放鬆，尾巴完整留在旁邊

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
13:00 in an ordinary airy RIO apartment's compact shaded LIVING SPACE, a real modest home with clean useful modern surfaces. LEFT tall slatted wooden LOUVER doors stand partly open to a narrow slice of deep green neighborhood foliage and light, not a landmark postcard window. RIGHT a plain natural COTTON HAMMOCK hangs diagonally in the background at normal human height, empty and visibly attached to wall hooks; one simple PEDESTAL FAN near the side wall, a small patch of square Brazilian COBOGO breeze-block screen upper-middle and a folded plain towel. Cool pale mint-green POLISHED CEMENT floor, off-white walls, one practical low storage cabinet, NO sofa, coffee table, brass reading lamp, rugs or decorative vase. ONE cream shorthaired cat LYING fully on its SIDE on cool floor centrally around x47%, y64%, forelegs loosely stretched and hind legs relaxed, complete tail alongside body, believable soft contact shadow and small natural face. Hard tropical noon light stops in a geometric bright strip near doors while cat rests in shaded coolness, gentle natural room with space to breathe. Bottom floor quiet and uncluttered, not a luxury tropical villa.
```

## afternoon · 雨停了，還想再坐一會兒

- 原圖：`afternoon.png`
- 時段：15:30
- 生活空間：街坊意象 · 雨後的候車亭
- 貓咪：銀灰虎斑縮著四腳坐成麵包狀，耳朵立著，尾巴貼著身體，留在乾燥座面上

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
15:30 just AFTER a tropical shower at an ordinary neighborhood BUS SHELTER in RIO, viewed at an angle along the street, not straight-on symmetrical storefront. A simple clear polycarbonate ROOF with slender steel posts covers a dry pale BLUE METAL bench; one clear glass side panel on LEFT, open right side, no advertisement board or readable timetable. Upper-middle a gently climbing street of modest pale facades beneath dense rain-washed trees and a soft green hill. Wet dark asphalt beyond shelter with one shallow puddle reflecting pale clearing sky; pavement UNDER roof and bench are DRY, NO falling rain, droplets overlay or streaks painted into art. ONE small SILVER-GRAY tabby in a compact alert LOAF pose on central blue bench seat around x50%, y62%, all paws tucked under chest, upright ears and open natural eyes, complete tail snugly curled alongside body, whole cat unobscured by posts. Cool overcast silver light with a small warm clearing patch on street, practical public everyday pause, no bags blocking cat, no cafe table, tea, flower pots or lavish decor. Lower 18% simple dry shelter paving, not giant puddle.
```

## sunset · 陽傘收起，海風還在

- 原圖：`sunset.png`
- 時段：18:00
- 生活空間：Copacabana 海邊意象 · 收攤前的小亭
- 貓咪：棕虎斑在步道上伸懶腰，前腿向前探，臀部抬高，尾巴自然彎向側面

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
18:00 at a modest COPACABANA seaside KIOSK before closing, open beachside diagonal layout, no window framing. RIGHT a small practical pale turquoise kiosk side counter with a few green COCONUTS and a plain insulated cooler, LEFT two neatly tied folded beach umbrellas lean beside a simple stack of lightweight stools. Center broad dry black-and-cream WAVE-PATTERN mosaic promenade, recognizable Copacabana pavement but softly painted and not overly busy. Upper-middle a modest complete curved ocean coastline and distant rounded rocky green headland under peach-lilac evening sky, no impossible sun setting into an east-facing ocean; warm fading light comes gently from land side, soft ocean horizon. ONE small brown TABBY doing a long natural FORWARD STRETCH on the broad safe central promenade around x47%, y63%, front paws extended, chest lowered, hindquarters raised, all four legs and complete gently curved tail visible, small believable cat with weight on paving. Few empty beach chairs far away, calm sea, coconut stall suggests everyday work, no lettering, logos, tourists posed, tea setup or generic ornate decor. Bottom 18% quiet broader simple paving with subdued wave pattern.
```

## evening · 球場的燈，比晚風慢一點

- 原圖：`evening.png`
- 時段：21:00
- 生活空間：街坊意象 · 夜間小球場外
- 貓咪：薑黃長毛貓四腳站在寬看臺上，身體朝向球場，回頭看向觀者，蓬鬆尾巴完整可見

每景實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
21:00 at the OUTSIDE EDGE of a small ordinary RIO neighborhood FUTSAL COURT, local evening recreation, not a stadium. Low wide pale concrete spectator STEPS in foreground, blue-painted chain-link fence angles away on LEFT and a small court with simple white painted lines and one small goal sits beyond upper-middle. Two distant tiny softly painted players are optional and secondary, no crowd, no scoreboards or readable numbers. Behind court low apartment facades have a few warm lit square windows under deep indigo sky, one practical court floodlight out of frame casts soft cool light, warm household windows contrast. One plain sports bag and a reusable WATER BOTTLE rest well to RIGHT of cat, a ball beside bag. ONE small ginger LONGHAIRED cat STANDING naturally on all four paws on the broad dry central spectator step around x46%, y63%, body oriented toward court but head TURNED BACK toward viewer in profile, complete fluffy tail gently curved alongside and entirely visible, natural proportions not anthropomorphic. Distinct open public space, no cafe, game table, sofa, terrace tea setup or plants framing a window. Lower 18% plain concrete steps, lived-in evening pause in a clean functional small neighborhood court.
```
