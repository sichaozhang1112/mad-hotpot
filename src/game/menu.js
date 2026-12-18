export const regions = ['成都', '云贵', '北京', '岭南', '南海', '江南', '两湖', '东北', '重庆', '亚洲', '高原', '幻境']

// These are game timings in simulated seconds.
export const foods = {
  beef: ['肥牛卷', 7], bok: ['青菜', 10], shiitake: ['花菇', 15], tofu: ['豆腐', 12],
  ball: ['鱼丸', 16], shrimp: ['鲜虾', 11], lotus: ['藕片', 13], crab: ['大螃蟹', 20],
  corn: ['玉米', 17], chili: ['红椒', 6], egg: ['溏心蛋', 9], enoki: ['金针菇', 8],
  dumpling: ['水饺', 15], octopus: ['章鱼仔', 13], star: ['星星', 8],
  lamb: ['羊肉卷', 7], potato: ['土豆片', 14], tripe: ['毛肚', 6], noodle: ['面条', 9],
  meatball: ['牛肉丸', 17], daikon: ['萝卜', 14], scallop: ['扇贝', 12], chicken: ['鸡腿', 19],
  bamboo: ['笋尖', 11], rib: ['排骨', 20], fillet: ['鱼片', 8], pork: ['五花肉', 10],
  spine: ['羊蝎子', 19], shreds: ['干丝', 10], belly: ['猪肚', 16], kimchi: ['辣白菜', 9],
  mint: ['薄荷', 6], pickle: ['酸菜', 9], cheese: ['芝士', 7],
  cabbage: ['白菜', 9], sausage: ['香肠', 8], cake: ['鱼糕', 12],
}

export const spoons = new Set(['tofu', 'ball', 'meatball', 'egg', 'dumpling'])
export const tools = ['筷子', '漏勺', '汤勺']

// The first three ingredients are the orders. Others provide extra scoring opportunities.
function dish(place, name, kind, items, note, trick = '') {
  return { place, name, kind, items: items.split(' '), note, trick }
}

export const menu = [
  dish('成都', '麻辣火锅', 'spicy', 'beef bok shiitake shrimp lotus corn tofu', '花椒的麻和辣椒的辣在红油里相遇。蘸一碗蒜泥香油，尝尝成都巷子里的烟火气。'),
  dish('成都', '番茄鲜锅', 'tomato', 'ball corn beef shiitake shrimp bok enoki', '酸甜番茄锅是聚餐时常见的温和选择。第一勺先尝汤，再涮一盘肥牛。'),
  dish('成都', '红白鸳鸯', 'dual', 'tripe tofu lotus chili beef enoki bok', '一边红汤，一边清汤。两种口味围坐一桌，各取所爱。'),
  dish('昆明', '山珍菌锅', 'mushroom', 'shiitake enoki chicken bamboo tofu potato bok', '云南人爱把山林里的菌香收进一锅鸡汤。菌菇品种繁多，游戏里的花菇只是其中一味。', 'sink'),
  dish('丽江', '腊排骨锅', 'clear', 'rib potato cabbage corn shiitake tofu bamboo', '丽江的腊排骨带着腌制的咸香，与时蔬同煮，洋芋吸饱了肉汤。'),
  dish('凯里', '红酸汤鱼', 'sour', 'fillet tofu chili bok enoki ball potato', '黔东南的红酸汤带着发酵的酸香。鱼肉配上蘸水，酸与辣就都齐了。', 'fish'),
  dish('北京', '铜锅涮肉', 'beijing', 'lamb cabbage tofu beef enoki meatball noodle', '炭火藏在铜锅中央，清水里点几片葱姜。薄羊肉片蘸麻酱，别忘了韭菜花。'),
  dish('北京', '羊蝎子锅', 'mushroom', 'spine daikon noodle cabbage potato tofu lamb', '羊蝎子指的是羊脊骨。围着一锅浓汤啃骨头，再下一把面收尾。', 'heat'),
  dish('北京', '菊花暖锅', 'sun', 'fillet shrimp chicken bok shiitake pork bamboo', '秋日赏菊，也把菊花入馔。花瓣与清鲜的鱼片相配，添一缕清香。', 'whirl'),
  dish('潮汕', '牛肉火锅', 'clear', 'beef meatball daikon tripe bok corn tofu', '从吊龙到匙柄，不同部位各有口感。牛肉丸弹牙，沙茶酱是桌上的好搭档。', 'sink'),
  dish('顺德', '毋米粥锅', 'milk', 'scallop shrimp fillet beef bok enoki ball', '米熬到几乎看不见米粒，绵滑的粥水托着河鲜。最后那碗粥，收尽一席鲜味。', 'fish'),
  dish('广东', '胡椒猪肚鸡', 'milk', 'chicken belly shiitake corn tofu pork cabbage', '白胡椒的辛香钻进奶白色汤里。猪肚与鸡一同煲，先喝一碗浓汤暖暖身。', 'heat'),
  dish('海南', '椰子鸡', 'clear', 'chicken corn bamboo shiitake bok ball tofu', '椰子水的清甜衬着鸡肉的鲜。蘸碟挤上小青桔，添一点沙姜。', 'whirl'),
  dish('文昌', '糟粕醋锅', 'sour', 'shrimp octopus scallop fillet bok ball tofu', '酿酒留下的酒糟又发酵成酸香的汤底。文昌铺前的街头风味，遇上海鲜格外开胃。', 'fish'),
  dish('南海', '海鲜边炉', 'sea', 'crab shrimp scallop ball octopus fillet enoki', '靠海吃海，把鱼虾蟹贝聚到一炉。粤语里的打边炉，说的就是围炉吃火锅。', 'fish'),
  dish('桐乡', '明虾煲', 'clay', 'shrimp potato tofu chicken enoki cabbage corn', '桐乡街头的煲店里，明虾常和鸡爪、年糕搭伴。吸足酱汁的配菜同样抢手。', 'heat'),
  dish('淮扬', '干丝暖锅', 'sun', 'shreds shrimp bamboo chicken shiitake fillet bok', '一块豆腐干，片薄再切丝，考的是刀工。细细的干丝在汤中吸足鲜味。', 'sink'),
  dish('江南', '菊花鱼锅', 'clear', 'fillet crab bok shrimp enoki tofu bamboo', '菊香与鱼鲜相伴，清汤讲究一个淡字。河湖水产与时令蔬菜同席。', 'fish'),
  dish('荆州', '鱼糕火锅', 'milk', 'cake ball lotus fillet tofu bok pork', '鱼肉打蓉，蒸出细嫩的荆州鱼糕。切开一片，一面金黄，一面雪白。', 'fish'),
  dish('常德', '土鸡钵子', 'clay', 'chicken chili bamboo pork shiitake tofu bok', '常德待客，一桌能摆好几只小钵。桌上边炖边吃，土鸡与笋尖越煨越香。', 'heat'),
  dish('公安', '牛肉炉子', 'spicy', 'beef tripe daikon meatball chili cabbage tofu', '湖北公安县把牛肉火锅叫作牛肉炉子。江汉平原的水牛肉，在小炉上翻滚。', 'whirl'),
  dish('东北', '酸菜白肉', 'clear', 'pork pickle noodle dumpling tofu shiitake corn', '入冬前腌下的酸菜切成丝，白肉的丰腴遇上菜里的酸，正好解腻。', 'frost'),
  dish('吉林', '乌拉满锅', 'beijing', 'pork chicken meatball cabbage lamb tofu shiitake', '吉林乌拉满族火锅一桌荤素齐备。看完松花江上的雾凇，围着热锅慢慢吃。', 'sink'),
  dish('延边', '辣白菜锅', 'sour', 'kimchi tofu pork sausage noodle dumpling shiitake', '辣白菜的酸辣渗进软豆腐，添几片五花肉。热汤配白饭，窗外下雪也不怕。', 'frost'),
  dish('重庆', '牛油老锅', 'spicy', 'tripe beef potato lotus chili tofu enoki', '牛油托住花椒与辣椒的香气。毛肚脆，藕片爽，山城的夜宵热火朝天。', 'heat'),
  dish('重庆', '双味鱼锅', 'dual', 'fillet lotus ball beef chili shiitake bok', '一尾鱼也能吃出两种滋味。辣汤配藕片，清汤衬鱼鲜。', 'fish'),
  dish('重庆', '九宫格', 'grid', 'tripe meatball lotus chili beef potato tofu', '九个格子，火候不同。中间旺，四角缓，急着涮和慢慢煮的菜各有位置。'),
  dish('日本', '寿喜烧', 'mushroom', 'beef tofu enoki egg cabbage noodle shiitake', '酱油和糖调出咸甜的锅汁，薄牛肉、豆腐与菌菇在浅锅里吸味。', 'whirl'),
  dish('韩国', '部队锅', 'sour', 'sausage noodle kimchi egg tofu cheese pork', '泡菜的酸辣碰上香肠与午餐肉。锅中央铺一块方便面，等它慢慢散开。', 'heat'),
  dish('泰国', '冬阴功锅', 'curry', 'shrimp octopus shiitake scallop chili fillet ball', '香茅、南姜和柠檬叶带来清亮香气。酸辣的虾汤里，也有柔和浓郁的版本。', 'fish'),
  dish('西宁', '青海土锅', 'beijing', 'lamb meatball tofu daikon potato cabbage beef', '青海土火锅把丸子、牛羊肉和各式配菜层层码好，浇上高汤，围着炭火吃。', 'frost'),
  dish('拉萨', '牦牛肉锅', 'mushroom', 'beef shiitake potato tofu daikon bok bamboo', '藏式火锅里，高原牦牛肉和菌菇作伴。浓厚的肉香里有一丝山野气息。', 'sink'),
  dish('保山', '铜瓢牛肉', 'jade', 'beef chili mint tripe tofu bamboo potato', '滇西保山的大铜瓢里，牛肉与新鲜薄荷相遇。蘸上一点煳辣子，又香又冲。', 'whirl'),
  dish('冰宫', '极光冰锅', 'ice', 'star crab dumpling corn shrimp scallop octopus', '传说北风把星星封进冰块。用热汤化开它们，就能借来几秒钟的时间。', 'frost'),
  dish('地心', '熔岩魔锅', 'lava', 'octopus tripe star chili lamb chicken egg', '地心的红龙打起了呼噜。每逢它吐出一口火，整锅食材就会飞快变熟。', 'heat'),
  dish('天外', '星河盛宴', 'galaxy', 'crab shrimp scallop corn bok star shiitake', '窗外的银河映在金汤里，鲜虾与扇贝绕着蟹壳打转。集齐最后三颗星，点亮整张火锅地图。', 'cosmos'),
]
