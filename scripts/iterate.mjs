import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'

const note = process.argv.slice(2).join(' ').trim()
if (!note) throw new Error('请填写本轮迭代内容，如 npm run iterate -- "优化锅边细泡"')
const files = ['package.json','package-lock.json','CHANGELOG.md']
const before = await Promise.all(files.map(file => readFile(file,'utf8')))
const heading = /^## [vV]\d+\.\d+\.\d+/m
if (!heading.test(before[2])) throw new Error('更新记录缺少版本标题')
try {
  // npm's patch step promotes a prerelease to its base version first.
  execFileSync('npm',['version','patch','--no-git-tag-version','--ignore-scripts','--offline'])
  const { version } = JSON.parse(await readFile('package.json','utf8'))
  const entry = '## V'+version+'\n\n- '+note+'\n\n'
  await writeFile('CHANGELOG.md',before[2].replace(heading,old=>entry+old))
  execFileSync(process.execPath,['scripts/build.mjs','--review'],{stdio:'inherit'})
} catch (error) {
  await Promise.all(files.map((file,i)=>writeFile(file,before[i])))
  throw error
}
