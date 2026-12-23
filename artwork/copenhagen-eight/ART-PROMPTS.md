# 哥本哈根八景 · 完整提示詞與空間設計

使用內建 imagegen，每景各生成一張原生直式新圖；以文字統一水彩、不透明水彩、細鉛筆與紙紋，不套用既有城市的房間構圖，也不覆寫舊圖。

本輪交付八景原圖與獨立預覽，未在這輪修改正式播放器、提交或部署。其他 Agent 的整合狀態需依目前原始碼與發布紀錄確認。

## 八種生活空間

| 時段 | 地點 | 格局與生活物件 | 貓咪姿態 |
|---|---|---|---|
| 02:00 | Nørrebro 住宅意象 · 共用單車庭院 | 斜向黃磚庭院、深藍共用門、停放的貨運單車與雨罩、石鋪地和暖窗；沒有咖啡桌 | 橘白貓縮成麵包狀，醒著趴在貨運單車的摺好雨罩上，尾巴貼著身旁 |
| 06:00 | Nyhavn 街區意象 · 麵包房工作門口 | 工作間半高門、左側烤盤架與藍色亞麻袋、右側麵包板，門外運河彩色屋與晨光 | 黑貓在乾燥工作門檻伸懶腰，前腿探向前，臀部抬高，尾巴鬆鬆彎起 |
| 08:00 | 市中心住家意象 · 小廚房早餐角 | 霧藍平板櫃、白色層板早餐桌、內嵌窗臺座與橡木地板，小份黑麥麵包和水煮蛋 | 銀灰虎斑側蜷在寬窗臺座的薄坐墊上，一隻前腳垂過座緣，尾巴完整留在坐墊上 |
| 10:30 | 住宅意象 · 共用洗衣房 | 左側滾筒洗衣機、後方窄摺衣檯、藍色洗衣籃、右側上行階梯與紅褐地磚 | 三花貓伏低身體，用一隻前腳輕撥地上的捲襪，其他腳踏穩，尾巴自然彎向側邊 |
| 13:00 | Nokken 意象 · 小菜園與工具棚 | 紅木工具棚、側邊小溫室、低工作檯、香草菜畦和澆水壺，細碎石小徑 | 灰白貓後腳站穩在地上，兩隻前腳搭著很低的工作檯邊，伸長脖子好奇探看 |
| 15:30 | Islands Brygge 意象 · 港灣泳場更衣角 | 木板更衣牆與長座、毛巾掛鉤、游泳拖鞋、小平台與水梯，開放水面和低調城市屋頂 | 巧克力重點色貓背向觀者坐在寬木座上，側頭看水面，尾巴沿座面畫出鬆鬆的彎 |
| 18:00 | 內港意象 · 黃昏水上巴士碼頭 | 斜向寬木棧道、簡潔金屬候船欄杆、單車與通勤袋，黃色水上巴士和遠處黑鑽石圖書館 | 玳瑁貓沿乾木棧道斜向走來，前後腳自然交替，尾巴平緩伸在身後 |
| 21:00 | Christianshavn 意象 · 船屋小睡艙 | 斜木梯、白色弧形船艙壁、嵌入式低床、條紋棉被與羊毛毯，小艙口外可見運河夜色 | 藍灰長毛貓在寬低床上的羊毛毯翻肚休息，前腳鬆彎、後腳一收一伸，尾巴攤在旁邊 |

## 地方參考與藝術化處理

地方素材包含哥本哈根的運河、港灣、住宅、貨運單車與小菜園。下列來源提供城市與地區參考，住宅、麵包房、洗衣房、更衣角、菜園及船屋格局皆為藝術化想像，非特定場所現況或服務資訊。畫中時段是美術示意，並非當日實際天光或天氣。
- [Visit Copenhagen: Nyhavn](https://www.visitcopenhagen.com/copenhagen/planning/nyhavn-gdk474735)
- [Visit Copenhagen: Christianshavn](https://www.visitcopenhagen.com/copenhagen/areas/neighborhoods/area-guide-christianshavn)
- [Visit Copenhagen: Copenhagen Harbour](https://www.visitcopenhagen.com/copenhagen/planning/copenhagen-harbour-gdk647676)
- [Visit Copenhagen: Harbour Circle](https://www.visitcopenhagen.com/copenhagen/areas/neighborhoods/area-guide-the-harbour-circle)

## 共用提示詞

```text
Use case: illustration-story. Asset: ONE new finished native PORTRAIT 8:9 illustration, ideally 1024x1152, for half of a 16:9 dual-city clock. COPENHAGEN, DENMARK, ordinary present-day local life in a mild green season. Cohesive hand-painted watercolor and opaque gouache, delicate warm pencil edges, fine soft paper grain, believable human-scale perspective and restrained luminous Scandinavian colors. Local materials and practical traces of use, not a travel poster, showroom, luxury hotel or decorative hygge stereotype. This scene has its own floor plan, camera angle, foreground heights, furniture and floor material. No repeated generic living-room window plus sofa plus coffee table, reading desk, brass lamp, identical tiled room, giant arch or excessive decorative plants. ONE small anatomically natural painted full-body CAT with complete tail, coherent brushwork, natural eyes, correct limbs and grounded contact shadow. Not a photo cutout, sticker, exaggerated cartoon face or humanlike animal. Follow this particular cat pose. Entire cat must fit centrally inside x20-80%, y48-76%, no cropped paws or tail, not at bottom edge; about 20-30% of picture width. Keep any key recognizable building or boat modest and complete in x15-85%, y18-46%, including spires/roofline; no giant landmark. Top 10% visually quiet for a small label; bottom 18% simple fully painted floor/paving for subtle UI, not white blank space. Single full-bleed image, no collage, frame, split panel, lettering, numbers, readable signs, brands, clock, UI or watermark. No snow, Christmas decor, painted rain streaks or raindrop overlay. Atmosphere comes from soft northern daylight and ordinary life. Scene-specific direction follows:
```

## midnight · 單車回家，庭院還亮著

- 原圖：`midnight.png`
- 時段：02:00
- 生活空間：Nørrebro 住宅意象 · 共用單車庭院
- 貓咪：橘白貓縮成麵包狀，醒著趴在貨運單車的摺好雨罩上，尾巴貼著身旁

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
02:00 in a modest NØRREBRO apartment block's SHARED BICYCLE COURTYARD, an oblique shallow view rather than centered building facade. Yellow-brick walls, one plain deep-blue common entrance door with warm practical wall light at upper middle, several low warm apartment windows and a narrow patch of midnight blue sky, simple exterior metal stair on RIGHT. LEFT a clearly practical Danish cargo bicycle parked securely, its broad low FRONT CARGO BOX central enough to see, folded dark sage waterproof rain cover on its flat seat. ONE small ORANGE-AND-WHITE cat resting awake in a compact LOAF pose on that folded cover at x43%, y63%, paws tucked, natural attentive ears, complete tail curved beside body, cargo box broad enough to support it. A bicycle helmet hangs on a handle, one ordinary bicycle behind, simple gray stone-sett courtyard lower foreground, no café chairs, decorative string lights, crates of flowers, dining table, fireplace or sofa. Indigo sky with muted amber door light, clean functional courtyard with small signs of daily commuting.
```

## dawn · 第一爐麵包，第一個懶腰

- 原圖：`dawn.png`
- 時段：06:00
- 生活空間：Nyhavn 街區意象 · 麵包房工作門口
- 貓咪：黑貓在乾燥工作門檻伸懶腰，前腿探向前，臀部抬高，尾巴鬆鬆彎起

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
06:00, a humble working BAKERY BACK-ROOM doorway artistically imagined near NYHAVN, Copenhagen. View diagonally from a stone-floored work entrance, not a customer café. LEFT practical metal baking-sheet rack and blue linen flour sacks folded closed; RIGHT a plain worn beech bread board with two small rectangular rye loaves and a clean cloth, no teacups or glass pastry showcase. A simple straight timber HALF-HEIGHT service door is OPEN, broad low threshold clearly dry and clear. Upper-middle modest complete colorful narrow NYHAVN gabled houses across a strip of canal, full roof peaks below quiet pale-blue dawn sky, a small moored wooden boat secondary. ONE small solid BLACK cat doing a natural long FORWARD STRETCH on central dry threshold at x54%, y63%, front legs extended, chest low, hindquarters up, full gently curved tail visible, cat away from food preparation. Cool northern dawn with faint peach light on gables and one soft bakery light, practical early work, no number or shop sign, no generic sofa or arched window. Lower simple pale stone floor quiet.
```

## breakfast · 早餐留在窗邊，貓先睡了

- 原圖：`breakfast.png`
- 時段：08:00
- 生活空間：市中心住家意象 · 小廚房早餐角
- 貓咪：銀灰虎斑側蜷在寬窗臺座的薄坐墊上，一隻前腳垂過座緣，尾巴完整留在坐墊上

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
08:00 in an ordinary small COPENHAGEN apartment BREAKFAST KITCHEN, diagonal compact floor plan. LEFT shallow flat-front mist-blue cabinets and an ordinary white laminate breakfast shelf with one plate of dark RYE bread and cheese, a boiled egg in plain eggcup, one used ceramic coffee mug. RIGHT a broad safe built-in LOW WINDOW SEAT with thin oatmeal cotton cushion, no sofa, round coffee table or brass lamp. A modest RECTANGULAR side window upper-middle shows a small complete distant ROUND TOWER-style cylindrical brick tower and simple red roofs, discreet rather than giant postcard. Pale oiled OAK plank floor, cream wall, simple white radiator, soft morning reflected daylight without dramatic tropical sun. ONE small SILVER TABBY cat asleep SIDE-CURLED lengthwise on the wide low window-seat cushion at x61%, y62%, one front paw loosely dangling over seat edge, entire tail on cushion and all body supported, natural soft eyes. Clean lived-in home, folded dishcloth by sink, no decorative rug, fancy plants, floral vase or showroom clutter. Quiet lower oak floor complete.
```

## morning · 等衣服洗好，先撥一下襪子

- 原圖：`morning.png`
- 時段：10:30
- 生活空間：住宅意象 · 共用洗衣房
- 貓咪：三花貓伏低身體，用一隻前腳輕撥地上的捲襪，其他腳踏穩，尾巴自然彎向側邊

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
10:30 in a practical COPENHAGEN apartment block's SHARED LAUNDRY ROOM, everyday domestic place, NOT a café or workshop. LEFT a row of three simple front-loading white washing machines with round glass doors and blank simple controls, no lettering or numbers. BACK wall a narrow pale laminate folding counter with neatly folded plain towels, RIGHT a short staircase leads UP toward a yellow-brick courtyard door, one high small window supplies cool soft daylight. Red-brown quarry TILE floor, white-painted walls, a simple blue plastic laundry basket and folded metal drying rack off to side, no plants or decorative props. ONE small CALICO cat playfully CROUCHING low on the central dry floor at x46%, y63%, ONE forepaw extended to gently tap a rolled plain gray SOCK nearby; other paws firmly grounded, whole hindquarters and complete relaxed side-curved tail visible, anatomically correct quiet cat play, no humanlike gesture or oversized eyes. Cat stays outside machines and basket. Calm blue-white reflected northern light, warm brick at stair top, room useful and lived-in, not run-down. Bottom floor clear.
```

## noon · 小菜園裡，有位巡查員

- 原圖：`noon.png`
- 時段：13:00
- 生活空間：Nokken 意象 · 小菜園與工具棚
- 貓咪：灰白貓後腳站穩在地上，兩隻前腳搭著很低的工作檯邊，伸長脖子好奇探看

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
13:00 in a modest Copenhagen NOKKEN-inspired ALLOTMENT GARDEN, low human-scale outdoor layout. LEFT a small simple red-painted TIMBER tool shed with plain pale door, RIGHT a modest narrow lean-to GLASS greenhouse reflecting soft pale sky, neither fills frame. Central middle a very LOW broad wooden potting bench only cat-chest high, a few plain seedling pots, hand trowel and galvanized watering can. Simple raised herb and leafy vegetable beds beside a narrow GRAVEL path, one glimpse of low harbor-neighborhood roofs upper-middle, no luxury garden furniture or elaborate flower display. ONE small GRAY-AND-WHITE cat naturally REARING just enough to put BOTH front paws on the low potting-bench edge around x49%, y62%, hind paws solidly on gravel, body at a believable slight diagonal, neck stretched to peek over surface; entire body and complete long tail visible to side, not standing like a person, not sitting on bench. Gentle diffuse northern noon light, red wood, green herbs, warm gray gravel and a patch of faded work cloth imply gardening in progress. Bottom path quiet, no readable seed labels, letters or signage.
```

## afternoon · 毛巾還沒乾，水光先進來

- 原圖：`afternoon.png`
- 時段：15:30
- 生活空間：Islands Brygge 意象 · 港灣泳場更衣角
- 貓咪：巧克力重點色貓背向觀者坐在寬木座上，側頭看水面，尾巴沿座面畫出鬆鬆的彎

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
15:30 at a small sheltered CHANGING NOOK by an ISLANDS BRYGGE-style Copenhagen HARBOUR BATH, not a beach resort. LEFT simple vertical pale timber changing wall with two hooks holding a plain striped swim towel and a canvas swim bag; broad low plank seat angles across central foreground, a pair of plain rubber pool sandals safely to far side. RIGHT opening to a wide dry WOODEN platform and a simple stainless swim ladder beyond, calm steel-blue harbor water and modest red/cream Copenhagen roofline upper-middle under milky northern afternoon sky, no giant landmark necessary. ONE small CHOCOLATE-POINT cat, cream body with dark ears/muzzle/tail, SITTING with its BACK toward viewer on the wide central timber seat at x53%, y61%, small head turned in side profile toward water, entire cat and complete tail curved loosely along seat visible; cat safely back from water and unobscured by wall. Soft glints reflected onto timber, simple public changing space with functional details, no bar, coffee table, coconut, palm tree, sauna cliché or decorative plants. Quiet lower dry plank decking.
```

## sunset · 水上巴士，慢慢靠岸

- 原圖：`sunset.png`
- 時段：18:00
- 生活空間：內港意象 · 黃昏水上巴士碼頭
- 貓咪：玳瑁貓沿乾木棧道斜向走來，前後腳自然交替，尾巴平緩伸在身後

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
18:00 at a small sheltered Copenhagen INNER HARBOUR WATER-BUS LANDING, wide wooden boardwalk angles diagonally from lower frame to mid-left water, simple low brushed-metal waiting railing off to RIGHT, not high fence across cat. One ordinary city bicycle leans at far side with a plain navy commuter bag, no café table or seating furniture. Upper-middle a small complete yellow HARBOUR BUS boat approaches gently across slate blue water, no route numbers, letters or logos, full hull and roof inside safe central zone. Behind it across water a modest complete recognizable angular BLACK DIAMOND library-like dark waterfront facade, not a skyscraper or fantasy building; quiet rose-blue evening sky and low roofline. ONE small TORTOISESHELL cat WALKING in a gentle three-quarter diagonal toward viewer across broad DRY central wooden deck at x53%, y64%, natural alternating stride, all paws and complete low relaxed tail visible, not orange-white side profile. Northern dusk warm rose reflections mixed with cool blue, soft light, clear practical waiting space. Bottom deck calm, no painted rain or motion blur.
```

## evening · 船屋裡，今晚就躺成這樣

- 原圖：`evening.png`
- 時段：21:00
- 生活空間：Christianshavn 意象 · 船屋小睡艙
- 貓咪：藍灰長毛貓在寬低床上的羊毛毯翻肚休息，前腳鬆彎、後腳一收一伸，尾巴攤在旁邊

實際送給內建 imagegen 的內容為共用提示詞加上下列該景提示詞。

```text
21:00 inside a modest lived-in CHRISTIANSHAVN HOUSEBOAT's compact SLEEPING CABIN, distinctive boat geometry, NOT an apartment reading room. LEFT a short steep but practical teak ladder descends from a small open rectangular deck hatch; curved WHITE-painted hull walls and shallow exposed ribs, low built-in berth on RIGHT with a simple blue-and-cream striped cotton duvet and a plain folded WOOL blanket. One raincoat hangs by ladder, small simple warm wall light, pale teak plank cabin floor. Upper-middle open hatch shows a narrow calm canal, low moored houseboat roofs and a very SMALL COMPLETE gold-edged spiral Church-of-Our-Saviour-style spire above rooftops, safely central below navy sky, no giant cropped tower or round window framing half a landmark. ONE small BLUE-GRAY LONGHAIRED cat relaxing BELLY-UP on the broad low berth's wool blanket at x55%, y63%, exactly four natural legs, front paws loosely bent, one hind leg tucked and one comfortably extended, head resting sideways, entire fluffy tail laid alongside, anatomically convincing weight on soft blanket, no humanlike pose or giant face. Calm muted blue, pale wood and amber lamplight, no fireplace, sofa, coffee table, brass desk lamp or generic decor. Lower floor quiet.
```
