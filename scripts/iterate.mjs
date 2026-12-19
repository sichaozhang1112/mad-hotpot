import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'

const note = process.argv.slice(2).join(' ').trim()
if (!note) throw new Error('请填写本轮迭代内容，如 npm run iterate -- "优化锅边细泡"')
const files = ['package.json','package-lock.json','CHANGELOG.md']
const before = await Promise.all(files.map(file => readFile(file,'utf8')))
const current = JSON.parse(before[0]).version
const bump = current.includes('-') ? 'prerelease' : 'patch'
try {
  execFileSync('npm',['version',bump,'--no-git-tag-version','--ignore-scripts','--offline'])
  const { version } = JSON.parse(await readFile('package.json','utf8'))
  const entry = '## v'+version+'\n\n- '+note+'\n\n'
  await writeFile('CHANGELOG.md',before[2].replace('## v',()=>entry+'## v'))
  execFileSync(process.execPath,['scripts/build.mjs','--review'],{stdio:'inherit'})
} catch (error) {
  await Promise.all(files.map((file,i)=>writeFile(file,before[i])))
  throw error
}
