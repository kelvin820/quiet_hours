# 里斯本八景 · 完整提示詞與空間設計

使用內建 imagegen，每景一張新圖；文字統一水彩、不透明水彩、細鉛筆與紙紋，不套用其他城市的房間構圖，也沒有重畫既有城市。

本輪為原圖與獨立八景預覽，尚未接入正式播放器、提交或部署。

## 空間差異

| 時段 | 生活空間 | 格局與日常物件 | 成圖中的貓咪姿態 |
|---|---|---|---|
| 02:00 | Alfama 老公寓 · 夜間樓梯轉角 | 折返樓梯、藍白磁磚半牆、窄木門、雨傘桶與帆布買菜袋；沒有桌椅窗景組合 | 三花貓坐在寬階面，舉起一隻前腳洗臉，尾巴貼著身旁 |
| 06:00 | Alfama 山坡住家 · 清晨陽臺 | 狹長斜向陽臺、細鐵欄杆、可折曬衣架與洗衣盆，遠處層疊紅瓦與河面 | 橘白貓從晾著的床單下走過，四腳有自然步幅，尾巴輕輕翹起 |
| 08:00 | 老城街角 · 鄰里 Pastelaria | 右側玻璃糕點櫃、左側不鏽鋼咖啡機、黑白小地磚與低門檻；街上電車完整入景 | 黑貓端坐在門檻內，背向店內抬頭看街上的電車，尾巴彎在身旁 |
| 10:30 | Bica 坡道意象 · 住家門前小階臺 | 陡坡與旁側石階交錯，綠色窄門、買菜紙袋、小羅勒盆，低處黃色纜車與完整坡街 | 灰虎斑坐在石階，探頭聞買菜紙袋，尾巴伸在身後 |
| 13:00 | 老公寓 · 一人份家常廚房 | 狹長廚房、薄荷色層板櫃、瀝水架、淺色方桌與葡式磁磚；沒有客廳家具 | 奶油白貓在空木椅上睡熟，一隻前腳自然垂過椅緣，尾巴留在座面 |
| 15:30 | Alcântara 街區意象 · 單車修理鋪 | 半開鐵捲門、側邊吊掛單車、零件盒、低工作凳與灰水泥地，門外港區街道 | 黑白貓在工作凳下趴著，兩隻前腳交疊，頭抬起望向門外 |
| 18:00 | Ribeira das Naus · 河岸寬石階 | 開放河面與寬石階形成水平層次，折起的單車帽與帆布袋，遠處渡輪與大橋 | 銀灰虎斑在寬石階伸懶腰，前腿向前探、臀部抬高，尾巴彎向旁邊 |
| 21:00 | Graça 住家意象 · 夜間共用小院 | 住家共用小院、外廊樓梯、綠色摺椅與洗衣水槽，小方桌上未收的骨牌，暖窗與夜空 | 薑黃長毛貓在暖石地翻著肚子放鬆，前腳鬆鬆彎起，一隻後腳伸開，尾巴完整攤在旁邊 |

## 地方參考與藝術化處理

以坡地住宅、電車街道與河岸生活為地方素材，參考下列官方介紹。住宅、店面、觀看位置與貓為藝術化想像，不是特定營業場所的實景或現況記錄。歷史車輛出現在畫中，也不代表現行營運資訊。
- [Visit Lisboa: Alfama](https://www.visitlisboa.com/en/places/alfama)
- [Visit Portugal: Lisbon by Tram](https://www.visitportugal.com/en/destinos/lisboa-regi%C3%A3o/320317)
- [Visit Lisboa: Ribeira das Naus](https://www.visitlisboa.com/en/places/ribeira-das-naus)
- [Visit Lisboa: Tagus Route](https://www.visitlisboa.com/en/lisbon-stories/15-tagus-route/pois)

## 共用提示詞

```text
Use case: illustration-story. Asset: ONE new finished native PORTRAIT 8:9 illustration, ideally 1024x1152, for one half of a 16:9 dual-city clock. LISBON, PORTUGAL, contemporary ordinary neighborhood life. Cohesive hand-painted watercolor and opaque gouache, delicate warm pencil edges, fine paper grain, believable human-scale perspective and softly observed natural colors. Make the place genuinely lived-in through practical objects, materials, wear and specific spatial layout. This is not a tourist poster or luxurious themed hotel. Every scene has its OWN floor plan, furniture, foreground heights and camera direction; no reusable European reading room, giant arched window, sofa plus rustic table, brass lamp, or decorative flowers formula. ONE small anatomically natural painted full-body cat with complete tail and credible contact shadow, same paint and light as environment, not a photoreal cutout or cartoon sticker. Follow this scene's particular cat action. Cat must fit well inside x20-80%, y48-76%, away from all outer edges, not large in the frame. Important recognizable architecture, vehicle or skyline should be modest, fully visible and safe inside x15-85%, y18-48%, with no cut-off spires. Top 10% quiet enough for a small label, bottom 18% simple complete floor/paving for UI. Single full-bleed image, no collage, border, words, numbers, readable signs, logos, clock, UI, watermark. No painted rain streaks; weather will be added separately. A charming quiet place with everyday use, not sterile, not ornamental clutter. Scene-specific direction:
```

## midnight · 樓梯間留一盞燈

- 原圖：`midnight.png`
- 時段：02:00
- 生活空間：Alfama 老公寓 · 夜間樓梯轉角
- 成圖中的貓咪：三花貓坐在寬階面，舉起一隻前腳洗臉，尾巴貼著身旁

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
02:00 inside a modest old ALFAMA apartment STAIR LANDING, viewed diagonally across a switchback staircase, clear strong changes of level instead of a living room. Warm dim practical oval wall light, simple blue-and-white azulejo half-height wall, worn pale limestone steps, tall plain green-painted timber apartment door in upper middle, narrow iron balustrade ascending to the RIGHT. A galvanized umbrella stand, folded reusable canvas grocery bag and one pair of everyday shoes tuck by a door on LEFT. A small high unframed opening shows only navy night and a tiny red-tile roof patch; not a giant exterior landmark window. ONE small CALICO cat SITTING on a broad middle stair tread around x53%, y63%, grooming its cheek with ONE raised front paw, other front paw supporting weight, full tail resting neatly alongside, natural cat posture and face. Warm amber against cool worn tile, soft shadows on steps, no rugs, sofa, brass desk lamp, round table or tourist Fado decor. Quiet lower foreground is a complete broad stone landing, no objects at bottom edge.
```

## dawn · 晾衣繩上的第一道光

- 原圖：`dawn.png`
- 時段：06:00
- 生活空間：Alfama 山坡住家 · 清晨陽臺
- 成圖中的貓咪：橘白貓從晾著的床單下走過，四腳有自然步幅，尾巴輕輕翹起

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
06:00 on a narrow ALFAMA household BALCONY at soft pale blue and peach dawn, looking diagonally down over stepping red-tile rooftops to a slim silvery TAGUS river horizon. Upper middle a complete modest white dome inspired by Lisbon's NATIONAL PANTHEON among rooftops, distant and within safe central skyline area. Thin dark iron balcony rail angles away on RIGHT; LEFT an ordinary fold-out metal drying rack holds a plain white sheet and one faded blue shirt, a blue plastic laundry basin and simple clothespins below. The balcony is safely deep enough for walking, no cat balancing on railing. ONE orange-and-white cat WALKING naturally across the central balcony floor under the loose sheet hem around x52%, y63%, relaxed alternating stride, head and all four paws unobstructed, entire tail visible beyond sheet. Muted ochre facade, worn small terracotta floor tiles, cool river light and a first warm strip on laundry, no table, chair, teapot, plants in decorative rows or arched window. Bottom floor quiet and complete.
```

## breakfast · 電車經過，咖啡剛好

- 原圖：`breakfast.png`
- 時段：08:00
- 生活空間：老城街角 · 鄰里 Pastelaria
- 成圖中的貓咪：黑貓端坐在門檻內，背向店內抬頭看街上的電車，尾巴彎在身旁

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
08:00 in a small ordinary Lisbon neighborhood PASTELARIA, looking diagonally through its broad OPEN shopfront directly onto a narrow street. Foreground RIGHT a low angled glass pastry display case with a few distinct small golden pastel de nata custard tarts on plain trays, not giant oversized desserts; LEFT a compact practical stainless-steel espresso machine behind a shallow counter, two used white espresso cups and folded dish towel. Worn small black-and-cream floor tiles and a broad low stone entrance threshold centrally. Upper middle a COMPLETE modest recognizable vintage YELLOW Lisbon tram passing across the street, full roof and vehicle body clear, a little overhead wire, blue-white tiled house facade behind; no tram number or readable sign. ONE small BLACK cat SITTING upright just inside dry doorway around x49%, y63%, front paws together, full tail curved neatly on floor, head turned slightly UP toward tram. Cat stays away from food surfaces. Warm morning sunlight crosses tile floor, bakery glow, scuffed useful small shop rather than luxury cafe; no reading desk, sofa, brass lamp or decorative vase.
```

## morning · 坡道口，買菜回來了

- 原圖：`morning.png`
- 時段：10:30
- 生活空間：Bica 坡道意象 · 住家門前小階臺
- 成圖中的貓咪：灰虎斑坐在石階，探頭聞買菜紙袋，尾巴伸在身後

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
10:30 at the small raised front landing of an ordinary LISBON BICA hillside home, camera looks DIAGONALLY DOWN a steep narrow street. Distinct changing levels: pale limestone side steps descend from central foreground toward upper-middle street; a simple green straight timber door and a single little basil pot against blue-green tiled wall on RIGHT. A reusable plain brown paper grocery bag sits open on a broad DRY central step with just a loaf and a few leafy vegetables visible, no text. Upper-middle a modest COMPLETE yellow BICA-style historic funicular vehicle stands on sloping rails between ochre and pale pink narrow houses; depiction is an artistic neighborhood scene, no number/signage, vehicle completely visible inside skyline zone, not a tram cutting across flat street. ONE small gray tabby CROUCHING low beside the grocery bag around x49%, y62%, neck bent forward to SNIFF its rim, all paws grounded and complete long tail laid alongside stone step, face still partly visible in profile. Strong late morning angular sunlight on worn limestone, hillside rhythm, practical doorway, no table, chairs, hanging laundry, generic arch or cafe decor.
```

## noon · 午飯在小廚房慢慢等

- 原圖：`noon.png`
- 時段：13:00
- 生活空間：老公寓 · 一人份家常廚房
- 成圖中的貓咪：奶油白貓在空木椅上睡熟，一隻前腳自然垂過椅緣，尾巴留在座面

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
13:00 inside a modest lived-in LISBON apartment GALLEY KITCHEN, view lengthwise from short end, practical and compact. RIGHT a run of faded mint laminate cupboards, white enamel sink, metal dish draining rack with two plates and dish towel, a simple stove with a small saucepan. LEFT a narrow pale yellow FORMICA-topped rectangular table with just one plate, partly sliced tomato, bread and a plain water glass, no decorative coffee tableau. Muted blue-white geometric Portuguese ceramic tile backsplash, cream walls, old linoleum or tiny dull cream-gray tiles on floor. Upper-middle a SMALL RECTANGULAR partly open kitchen casement reveals a modest complete patch of old red rooftops and a leafy hill, not a giant postcard landmark; daylight comes from the side, no arch framing. ONE cream-white cat fully ASLEEP sprawled lengthwise on an EMPTY simple wooden chair central-left around x43%, y64%, one front paw hanging naturally over seat edge, entire body including hindquarters and tail resting along chair seat, relaxed small head, believable support. Everyday cooking in progress, tiny kitchen floor space quiet at bottom, no sofa, floor cushions, brass lamp or fancy plants.
```

## afternoon · 輪子停一下，午後繼續

- 原圖：`afternoon.png`
- 時段：15:30
- 生活空間：Alcântara 街區意象 · 單車修理鋪
- 成圖中的貓咪：黑白貓在工作凳下趴著，兩隻前腳交疊，頭抬起望向門外

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
15:30 in a tiny ordinary neighborhood BICYCLE REPAIR SHOP inspired by Lisbon ALCANTARA, view from LOW eye level across a working cement floor toward a wide half-raised metal ROLL-UP door. LEFT a repaired bicycle held sideways in a simple wall mount, one spare wheel and organized small open parts bins, a pump and cleaning rag; RIGHT a practical low metal mechanic stool and a plain tool board, no wood artisan desk, leather goods, boxes or souvenir display. Upper middle opening shows a short quiet port-neighborhood street of low pastel industrial facades, a glimpse of red steel structure suggesting distant 25 de Abril approach is optional and very small, no impossible giant bridge through window. ONE tuxedo black-and-white cat LYING BELLY-DOWN at rest beneath/just in front of the low stool around x57%, y63%, front paws clearly CROSSED, head lifted looking toward street, hindquarters and full tail visible extending sideways, enough negative space around it. Strong slanting afternoon stripe on cool gray concrete, dusty workshop blue and subdued rust tones, lived-in active repair tools but no person, no table-and-tea setup. Bottom floor quiet.
```

## sunset · 河面收下最後的金光

- 原圖：`sunset.png`
- 時段：18:00
- 生活空間：Ribeira das Naus · 河岸寬石階
- 成圖中的貓咪：銀灰虎斑在寬石階伸懶腰，前腿向前探、臀部抬高，尾巴彎向旁邊

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
18:00 on the broad safe dry pale-STONE riverfront STEPS of LISBON RIBEIRA DAS NAUS, open airy horizontal composition, looking west over golden TAGUS water. Upper-middle a modest COMPLETE recognizable red 25 DE ABRIL suspension bridge silhouette with full two towers below quiet pink-peach sky, distant and not dominating frame, one small ferry across the river. Lower mid-frame broad limestone step surfaces form clear horizontal terraces, one plain navy canvas bag and a bicycle helmet resting to RIGHT, no tables, chair, teapot, railing, potted flowers or gazebo. ONE small SILVER-GRAY tabby performing a natural long FORWARD STRETCH on the wide central dry stone step around x43%, y62%, front paws reaching forward, chest low, hindquarters raised, complete relaxed tail curved gently to side, entire body safely away from water or frame edge. Warm sunset light rakes stone texture and cat fur, soft river reflections, distant bank muted, quiet resident's pause after cycling. Bottom 18% simple dry stone paving, not cut-off cat or water.
```

## evening · 鄰居的燈還亮著

- 原圖：`evening.png`
- 時段：21:00
- 生活空間：Graça 住家意象 · 夜間共用小院
- 成圖中的貓咪：薑黃長毛貓在暖石地翻著肚子放鬆，前腳鬆鬆彎起，一隻後腳伸開，尾巴完整攤在旁邊

實際送給內建 imagegen 的內容為共用提示詞加上該景提示詞。下列保留原始提示詞，圖說依實際成圖調整。

```text
21:00 in a modest SHARED RESIDENTIAL COURTYARD inspired by Lisbon GRACA, view obliquely across an open-air domestic patio, not a restaurant or Moroccan riad. Faded butter-yellow and pale blue plaster house walls, simple straight external stair with GREEN metal rails on LEFT, small upper-middle patch of navy sky and complete row of a few warm lit square apartment windows, red roof edges. RIGHT foreground a plain small square zinc-topped folding game table with a few blank ivory-and-black domino pieces left midgame and two green metal folding chairs pushed back, no lettering or numbers readable. A practical stone laundry sink against back wall, little basil pots irregularly by doors, black-and-white Portuguese pavement in small worn patches, not ornamental fountain or tiled palace. ONE small ginger LONGHAIRED cat relaxing in a natural BELLY-UP sideways roll on the warm DRY courtyard paving centrally around x48%, y64%, front paws loosely curled, one hind leg tucked and the other comfortably extended, head turned sideways on the stone, exactly four anatomically correct legs and complete fluffy tail laid alongside, convincing weight and grounded contact shadow. Cat is small and safely within the central safe zone, not on a wall or chair, not upright, not a humanlike pose. One warm basic wall light, soft indigo night, lived-in peaceful communal space. Quiet lower floor, no lavish lanterns, sofa or giant arched window.
```
