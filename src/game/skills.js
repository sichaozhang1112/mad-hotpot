// Every entry is a set of three matching utensils. One set per round.
export const kits = [
  { name:'朱漆金线', detail:'连击每满 3 份，额外加 15 分', streak:15 },
  { name:'蜀山翠竹', detail:'三种工具的瞄准范围扩大 30%', reach:1.3 },
  { name:'景德青花', detail:'完美火候前后各放宽 0.45 秒', tolerance:.45 },
  { name:'川椒烈焰', detail:'达到最佳火候前，升温加快 20%', fast:1.2 },
  { name:'南海拾贝', detail:'海鲜出餐加 25 分，拍鱼后清汤 8 秒', catch:25, clear:8 },
  { name:'冰川凝露', detail:'过了最佳时刻，煮老速度减半', slow:.5 },
  { name:'御膳金龙', detail:'完美出餐加 12 分，生或老多扣 10 分', perfect:12, penalty:10 },
  { name:'熊猫团子', detail:'每送一份，所有在等的客人恢复 2 秒耐心', patience:2 },
  { name:'蒸汽机关', detail:'漏勺一次托起目标和最近两份，持续 7 秒', lift:7, extra:2 },
  { name:'星河流光', detail:'每完成一张订单，加时 2 秒', seconds:2 },
]

const seafood = new Set(['ball','shrimp','crab','fillet','scallop','octopus','cake'])
const greens = new Set(['bok','shiitake','lotus','corn','enoki','potato','daikon','bamboo','cabbage','mint','pickle','kimchi','chili'])
const secrets = [
  {name:'海味三鲜', text:'食材上浮 10 秒', key:'float'},
  {name:'时蔬拼盘', text:'加时 6 秒', key:'time'},
  {name:'炉火纯青', text:'10 秒内出餐每份多 20 分', key:'extra'},
]
export const catchWindow=4
export const expired=elapsed=>elapsed>catchWindow+1e-8

export function kitBonus(g,id,perfect) {
  const kit=kits[g.kit]
  if (kit.patience) {
    for (const ticket of g.tickets) ticket.left=Math.min(ticket.duration,ticket.left+kit.patience)
  }
  if (kit.catch && seafood.has(id)) return kit.catch
  if (kit.perfect && perfect) return kit.perfect
  if (kit.streak && g.combo%3===0) return kit.streak
  return 0
}

// Count only successful catches. An off-menu portion can complete a secret,
// but it never fills a ticket, raises the ordinary combo or pays by itself.
export function discover(g,id,offMenu) {
  const history=g.trail
  history.push({id,offMenu,at:g.handTime})
  while(history.length>3 || expired(g.handTime-history[0].at)) history.shift()
  if (history.length<3 || !history.some(x=>x.offMenu)) return
  const ids=history.map(x=>x.id)
  if (new Set(ids).size<3) return
  const recipe=secrets[ids.filter(i=>seafood.has(i)).length>=2?0:ids.filter(i=>greens.has(i)).length>=2?1:2]
  if (g.found.includes(recipe.key)) return
  history.length=0
  g.found.push(recipe.key)
  g.score+=60
  if (recipe.key==='time') g.left+=6
  else {
    g.boost[recipe.key]=g.elapsed+10
    if (recipe.key==='float') for (const p of g.pieces) p.depth=0
  }
  return recipe
}
