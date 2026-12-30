const { readFileSync, writeFileSync } = require('node:fs')

const readme = readFileSync('../README.md', 'utf8').replaceAll('\r\n', '\n')
const prompt = readme.match(/## 安装与更新[\s\S]*?```text\n([\s\S]*?)\n```/u)?.[1]

if (!prompt) throw new Error('README 中缺少安装提示词')

writeFileSync('install.js', `const installPrompt = ${JSON.stringify(prompt)}\n`)
