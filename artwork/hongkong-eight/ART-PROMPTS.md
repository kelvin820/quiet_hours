# 香港八景 · 完整提示詞與空間設計

使用內建 imagegen，每景各生成一張新的原生直式插畫，以文字統一水彩、不透明水彩、細鉛筆與紙紋，沒有套用既有城市的房間構圖或覆寫舊圖。

本輪交付原圖與獨立小樣，未在這輪修改正式播放器、提交或部署。其他 Agent 的整合狀態以目前原始碼與發布紀錄為準。

## 八種生活空間

| 時段 | 地點 | 格局與生活物件 | 貓咪姿態 |
|---|---|---|---|
| 02:00 | 深水埗意象 · 收舖後的布料小店 | 狹長店面、木抽屜櫃、布卷與鈕扣罐、半落鐵閘，暖色後房與灰磨石地 | 銀灰貓蜷睡在低處敞開的淺抽屜裡，頭枕前腳，尾巴環著身體 |
| 06:00 | 深水埗唐樓意象 · 清晨晾衣天台 | 矮混凝土牆、晾衣架、藍洗衣盆、水管與密集樓宇，遠處完整獅子山山形 | 黑白貓背向觀者坐在寬矮臺上，側頭看晾衣繩旁的小鳥，尾巴沿臺面彎著 |
| 08:00 | 灣仔意象 · 街角茶餐廳早餐 | 綠瓷磚牆、棕色直背卡座、小圓鋼腳桌、奶茶與菠蘿油，開放門口與棋盤地磚 | 橘色短毛貓自然走過卡座與門口之間，四腳有步幅，尾巴平緩翹起 |
| 10:30 | 港島街坊意象 · 叮叮車旁修錶店 | 右側窄玻璃櫃與綠工作墊、放大鏡和小零件、左側開門、灰小方磚，街上雙層電車 | 三花貓坐在矮凳旁，舉起一隻前腳輕撥皮錶帶，尾巴伸在身後 |
| 13:00 | 屋邨生活意象 · 午間連廊歇腳角 | 長向連廊、淡橘混凝土牆、方格通風磚、低石座、膠凳與買菜網袋，遠處住宅天井 | 奶油色短毛貓側躺在陰涼地面，前腳放鬆伸開，後腳鬆鬆擺著，完整尾巴留在旁邊 |
| 15:30 | 天星碼頭意象 · 午後候船長椅 | 綠色木長椅、碼頭鋼柱與棚頂、海面欄杆、綠白渡輪和遠處維港中環天際線 | 黑貓坐在寬木座上，抬起一隻前腳舔洗，尾巴完整沿座面放著 |
| 18:00 | 長洲海旁意象 · 單車店門前 | 窄海旁巷、側邊單車架與輪胎、低水泥臺、纜繩與小漁船，西面海灣暖色晚霞 | 玳瑁貓在乾燥低臺上伸懶腰，前腿向前探、臀部抬高，尾巴自然彎起 |
| 21:00 | 大坑街坊意象 · 夜間大排檔旁 | 綠色鐵皮檔口、可摺小方桌、鋼腳凳、不鏽鋼鍋與棚下乾地，街面反射暖燈色 | 藍灰長毛貓四腳站在棚下乾燥門檻，身體朝向街口，回頭張望，蓬鬆尾巴完整可見 |

## 地方參考與藝術化處理

以香港街坊小店、唐樓、公屋連廊、渡輪與離島生活為地方素材。下列來源提供地區與文化參考；店家、天台、連廊、碼頭角落及觀看位置皆為藝術化想像，非特定場所現況記錄。畫中時段、晚霞及濕地面為美術設定，不是當日實際天光或氣象。
- [Hong Kong Tourism Board: Sham Shui Po](https://www.discoverhongkong.com/eng/neighbourhoods/sham-shui-po.html)
- [Hong Kong Tourism Board: Star Ferry](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-star-ferry-pier.html)
- [Hong Kong Tourism Board: Cheung Chau](https://www.discoverhongkong.com/eng/neighbourhoods/outlying-islands/cheung-chau-island-hopping.html)
- [Hong Kong Tourism Board: Dai Pai Dongs](https://www.discoverhongkong.com/eng/food-and-drink/must-visit-dai-pai-dongs.html)

## 共用提示詞

```text
Use case: illustration-story. Asset: ONE new finished native PORTRAIT 8:9 illustration, ideally 1024x1152, for half of a 16:9 dual-city clock. HONG KONG, ordinary contemporary local life. Cohesive hand-painted watercolor and opaque gouache, warm fine pencil edges, soft paper grain, believable human-scale perspective, restrained natural colors with specific local materials. A quietly lived-in place with practical details, not a skyline postcard, luxury hotel, themed restaurant or generic exotic old Chinatown. The scene MUST have its own floor plan, foreground height, camera direction, furniture and floor material. No repeated European reading room, giant centered window, sofa with rustic coffee table, brass lamp or generic floral decor. ONE small anatomically natural painted full-body CAT including complete tail, same brushwork and coherent light/contact shadow as environment. Natural face, correct limbs, not photo cutout, sticker or anthropomorphic cartoon. Follow this scene's unique cat action. Keep ENTIRE cat central inside x20-80%, y48-76%, away from edges and bottom clock area; about 20-30% of image width. Any key skyline/vehicle/landmark must be modest and entirely within x15-85%, y18-46%, no cut-off peaks or spires. Top 10% visually calm for a small label; bottom 18% quiet fully painted floor/paving, not white blankness. One full-bleed image, NO collage, frame, panels, writing, readable Chinese or English signs, invented glyphs, numbers, brand logos, clocks, UI or watermark. Street color can come from offscreen reflected light; do not rely on fake neon lettering. No painted rain streaks or raindrop overlay; weather may be animated separately. Clean functioning homes and shops with traces of use, not all crumbling buildings, no tourism clichés or decorative lantern packs. Scene-specific direction follows:
```

## midnight · 布料店收工，牠還沒下班

- 原圖：`midnight.png`
- 時段：02:00
- 生活空間：深水埗意象 · 收舖後的布料小店
- 貓咪：銀灰貓蜷睡在低處敞開的淺抽屜裡，頭枕前腳，尾巴環著身體

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
02:00 in a modest SHAM SHUI PO fabric-and-notions SHOP after closing, long narrow asymmetric shop aisle seen obliquely from just inside doorway. LEFT low worn timber drawers and organized bolts of plain cotton fabric, a few clear jars of buttons on BACK shelf, RIGHT a half-lowered practical gray steel roller shutter reveals only a strip of indigo quiet lane and muted cyan/amber reflected offscreen shop light, NO readable signs. One simple soft fluorescent strip over work area and warm domestic rear-room doorway upper-middle. Central low shallow wooden drawer has been left OPEN near floor, lined with a small plain folded fabric offcut. ONE small SILVER-GRAY cat CURLED ASLEEP inside that broad shallow drawer at x47%, y64%, entire body and full wrapped tail visible, head on forepaws; drawer wide and safe, no cat hidden in clutter. Gray fine terrazzo floor, practical fabric cutter and cloth tape folded without markings on distant counter, no giant window, sofa, café furniture or luxury ornaments. Bottom clear quiet aisle floor, still ordinary working shop rather than dusty antique fantasy.
```

## dawn · 天台有風，樓下還沒醒

- 原圖：`dawn.png`
- 時段：06:00
- 生活空間：深水埗唐樓意象 · 清晨晾衣天台
- 貓咪：黑白貓背向觀者坐在寬矮臺上，側頭看晾衣繩旁的小鳥，尾巴沿臺面彎著

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
06:00 on an ordinary SHAM SHUI PO TONG LAU rooftop at soft pale peach and blue dawn, open practical household utility space, not a luxury terrace. Low broad CONCRETE parapet and one wide central low step, LEFT simple metal drying rack with plain cotton shirts, a blue plastic washing basin, short exposed service pipe and practical bucket; RIGHT dense but modest Hong Kong residential facades with aluminum windows, external air conditioners and small laundry poles, no signs. Upper-middle a COMPLETE modest distant LION ROCK ridge silhouette behind layered rooftops, summit and profile safely inside image, no skyscraper dominating. ONE small TUXEDO black-and-white cat SITTING with BACK toward viewer on the broad central low concrete step at x50%, y63%, head in side profile looking at ONE tiny bird on a clothesline well above, full tail gently curved along step; all body safely back from roof edge. Simple gray concrete floor, soft early city light, no tea table, loungers, flower wall, decorative lanterns or European shutters. Bottom floor quiet and complete.
```

## breakfast · 奶茶到了，菠蘿油還熱著

- 原圖：`breakfast.png`
- 時段：08:00
- 生活空間：灣仔意象 · 街角茶餐廳早餐
- 貓咪：橘色短毛貓自然走過卡座與門口之間，四腳有步幅，尾巴平緩翹起

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
08:00 in a small ordinary WAN CHAI CHA CHAAN TENG, diagonal view across a compact breakfast corner toward a wide OPEN street doorway, NOT a grand window living room. LEFT jade-green small ceramic wall tiles and a straight brown vinyl BOOTH, RIGHT a small practical round pale-laminate table on a steel pedestal, one plain glass of Hong Kong milk tea and a small plate with PINEAPPLE BUN and a visible thin slab of butter, no printed cup branding. Worn cream-and-charcoal small checker floor, compact stainless serving counter far back, simple ceiling fan upper side, no signs or menus. Outside upper-middle a small patch of dense pastel tong-lau facades, ordinary morning street, no generic pagoda. ONE small solid GINGER SHORTHAIR cat WALKING in natural three-quarter profile through dry central floor space between booth and threshold at x48%, y64%, all paws and complete softly raised tail visible, cat away from food surfaces, natural small eyes. Warm breakfast light, practical eatery materials and used plate, no brass lamp, sofa-coffee table setup, French bistro props or ornate Chinese decor. Lower tile floor calm.
```

## morning · 錶帶放一下，讓牠研究

- 原圖：`morning.png`
- 時段：10:30
- 生活空間：港島街坊意象 · 叮叮車旁修錶店
- 貓咪：三花貓坐在矮凳旁，舉起一隻前腳輕撥皮錶帶，尾巴伸在身後

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
10:30 in a tiny ordinary Hong Kong WATCH-REPAIR SHOP opening onto an Island-side tram street. Distinct plan: RIGHT narrow glass-topped repair counter and a plain green work mat with a small magnifier and orderly tiny watch PARTS, not clocks or readable watch dials; LEFT simple open aluminum shop door. Small matte gray square floor tiles, useful peg hooks and one low plain metal stool in central foreground, no decorative desk lamp or plants. Upper-middle through shop opening a COMPLETE modest recognizable HONG KONG DOUBLE-DECKER TRAM passing along street, full roof and vehicle body inside safe zone, cream-and-muted-green livery with no advertising, text or route number, compact tong-lau facades behind. ONE small CALICO cat playfully CROUCHING on dry central floor beside low stool at x48%, y63%, ONE front paw reaching to gently tap a loose plain leather watch STRAP lying on low stool edge, other paws supporting body, full tail relaxed to side and all four limbs anatomically natural. Soft late-morning reflected city light, everyday careful repair place, no bakery props, brass lamp, sofa or giant tourist skyline. Bottom quiet tiled floor.
```

## noon · 連廊這一角，剛好有點涼

- 原圖：`noon.png`
- 時段：13:00
- 生活空間：屋邨生活意象 · 午間連廊歇腳角
- 貓咪：奶油色短毛貓側躺在陰涼地面，前腳放鬆伸開，後腳鬆鬆擺著，完整尾巴留在旁邊

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
13:00 in a clean ordinary HONG KONG PUBLIC-HOUSING COMMON CORRIDOR, an artistically imagined lived-in estate rather than a particular named building. Long diagonal perspective: simple pale peach concrete wall on LEFT with one plain gray flat entrance door and a mesh grocery bag hung beside it, RIGHT square-grid concrete ventilation screen and low integrated stone seat, a single small blue plastic stool tucked by wall. Beyond upper-middle opening the inner COURTYARD of layered cream and soft green apartment walkways and practical laundry poles, no fake skyline or temple. Small pale gray nonslip tiled corridor floor, a strong geometric strip of noon light stops before cool shaded resting area; no apartment number or signage. ONE small CREAM SHORTHAIRED cat LYING fully on its SIDE on dry shaded central corridor floor at x48%, y64%, forelegs relaxed forward, hind legs loose, complete tail alongside and natural contact shadow, quietly comfortable not distressed. Useful clean communal daily place, a folded reusable grocery bag and pair of slippers secondary, no table, sofa, decorative rug or potted jungle. Bottom corridor floor quiet and complete.
```

## afternoon · 等下一班船，先洗個臉

- 原圖：`afternoon.png`
- 時段：15:30
- 生活空間：天星碼頭意象 · 午後候船長椅
- 貓咪：黑貓坐在寬木座上，抬起一隻前腳舔洗，尾巴完整沿座面放著

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
15:30 in a sheltered STAR FERRY PIER waiting corner, view diagonally past a wide practical GREEN-painted wooden bench, weathered steel column LEFT and plain high pier roof, not a tour boat luxury lounge. A simple low safety railing sits beyond seat, upper-middle calm VICTORIA HARBOUR and a COMPLETE modest GREEN-AND-WHITE traditional STAR FERRY boat arriving across water, no logos or readable text. Far across harbor a small restrained CENTRAL skyline with a complete modest IFC-like tall rounded-top tower, all spires safely within upper-middle, not giant glass towers filling image. ONE small BLACK cat SITTING on broad central green bench seat at x51%, y61%, grooming by gently LICKING ONE raised front paw, other paw supporting body, complete tail visible along seat, natural face, no humans treating cat as passenger. Muted sea-blue afternoon reflections, soft harbor haze, simple gray pier floor, practical rope cleat off to side and a plain canvas bag far from cat. No hanging red lanterns, café table, teacup, reading-room window or fake signage. Lower complete quiet pier paving.
```

## sunset · 長洲慢一點，海風還沒收工

- 原圖：`sunset.png`
- 時段：18:00
- 生活空間：長洲海旁意象 · 單車店門前
- 貓咪：玳瑁貓在乾燥低臺上伸懶腰，前腿向前探、臀部抬高，尾巴自然彎起

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
18:00 at an ordinary small BICYCLE REPAIR doorway beside CHEUNG CHAU's west-facing harbor promenade, low diagonal sea-lane composition, no grand window. LEFT a simple wall-side bicycle rack and one spare tire, a plain pump and folded work cloth; RIGHT a low broad dry CONCRETE step with one short rope coil far aside. Upper-middle modest colorful working fishing boats and small sampans in calm harbor under peach-rose evening sky, low island headland COMPLETE and secondary, practical narrow island street fronts receding on side, no giant Victoria skyline or tropical resort beach. ONE small TORTOISESHELL cat doing a natural long FORWARD STRETCH on safe central dry broad step at x49%, y63%, front paws extended, chest low and hindquarters up, complete gently curved tail visible, well back from harbor edge. Warm late light reflects softly from water onto worn pale paving, local bicycle and fishing work, no café tea setup, decorative flower pots, fake Chinese signs or oversized fishing gear. Bottom clear quiet concrete and paving, no painted rain streaks or fallen trash.
```

## evening · 大排檔的熱氣，慢慢散開

- 原圖：`evening.png`
- 時段：21:00
- 生活空間：大坑街坊意象 · 夜間大排檔旁
- 貓咪：藍灰長毛貓四腳站在棚下乾燥門檻，身體朝向街口，回頭張望，蓬鬆尾巴完整可見

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
21:00 beside a modest TAI HANG-inspired HONG KONG DAI PAI DONG after the main dinner rush, open practical STREET-STALL layout, not restaurant lounge. LEFT green-painted metal cooking stall with a tidy stainless stock pot, ladle and a little soft steam; RIGHT two small square folding laminate tables and steel-legged stools pushed partly under, one used simple bowl and folded wiping cloth. Simple plain canvas awning covers central dry threshold, side street outside has a few damp reflective patches catching warm amber and faint offscreen teal light, NO falling rain, no painted rain streaks, neon letters or readable signboards. Upper-middle dense small residential windows and a slim dark city-sky gap, not giant landmark. ONE small BLUE-GRAY LONGHAIRED cat STANDING naturally on all four paws on the broad dry central stall threshold at x48%, y64%, body oriented toward street but head TURNED BACK in profile, complete fluffy tail laid gently to side, natural proportions and contact shadow, cat away from cooking counter. Warm practical bare bulb below awning, cool city evening beyond, cooking steam secondary. Bottom dry quiet stone paving, no generic red lanterns, palace decor, sofa or giant arch.
```
