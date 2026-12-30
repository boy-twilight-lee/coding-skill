const skills = {
  ts: {
    name: 'ts-code-rules',
    tokens: ['1.45k', '17.33k'],
    rules: [
      '先确定改动范围，从模块公开入口导入，避免依赖其他模块的内部实现。',
      '明确哪一层负责校验参数，减少业务逻辑和界面中的重复判断。',
      '在能够处理失败的地方捕获异常，并保留有助于定位问题的信息。'
    ]
  },
  vue: {
    name: 'vue-code-rules',
    tokens: ['1.75k', '16.06k'],
    rules: [
      '统一单文件组件的区块顺序、模板属性排列与动态类名写法。',
      '根据项目配置使用自动导入，检查编译宏、属性访问与响应式 API。',
      '按职责拆分复杂组件，明确上下文由哪层提供、哪些子组件消费。'
    ]
  },
  css: {
    name: 'css-code-rules',
    tokens: ['1.96k', '16.54k'],
    rules: [
      '沿用已有组件的样式语言与作用域，按复杂度决定是否提取样式文件。',
      '按实际 DOM 层级组织选择器，在所属元素内编写伪类和状态分支。',
      '一维布局优先使用 Flexbox，检查滚动区域，清理重复和无效声明。'
    ]
  },
  command: {
    name: 'command-execution-rules',
    tokens: ['1.22k', '2.42k'],
    rules: [
      '简单的固定命令直接执行，多步骤编排和输出解析优先使用 Python。',
      '单独指定工作目录，把路径和外部输入作为参数传递，避免拼接进命令源码。',
      '检查退出码、标准输出和错误输出，区分启动失败、命令失败与执行超时。'
    ]
  }
}

const examples = [
  {
    prompt: '用 Vue 3、TypeScript 和 Less 开发一个可搜索的用户列表组件，保持现有项目风格。',
    matches: [
      ['vue', '组织模板与组件结构，选择响应式 API。'],
      ['ts', '定义用户数据类型，划分搜索逻辑与组件的职责。'],
      ['css', '限定样式作用域，安排搜索栏和列表的布局。']
    ]
  },
  {
    prompt: '使用 $ts-code-rules 审查这次改动，重点检查支付模块的依赖边界和错误处理。',
    matches: [['ts', '检查跨模块导入是否经过公共入口，确认支付失败时调用方能收到错误。']]
  },
  {
    prompt: '检查订单页的样式，让工具栏固定在顶部，订单列表独立滚动，移除多余的声明。',
    matches: [['css', '检查 Flex 容器的高度约束，把滚动交给列表，清理重复的重置样式。']]
  },
  {
    prompt: '运行仓库里已有的构建和测试命令，分别报告结果。若有失败，保留关键报错。',
    matches: [['command', '先确认检查脚本和工作目录，再分别执行，保留各自的退出码与错误输出。']]
  }
]

const diffs = {
  ts: {
    task: '修复订单加载失败后一直转圈的问题。请用 @/apis 导出的 fetchOrder，保留原始异常供调用方提示。',
    before: `-import { fetchOrder } from '../../apis/order'

async function loadOrder(id: string) {
  loading.value = true
-  const order = await fetchOrder(id)
-  loading.value = false
-  return order
}`,
    after: `+import { fetchOrder } from '@/apis'

async function loadOrder(id: string) {
  loading.value = true
+  try {
+    return await fetchOrder(id)
+  } finally {
+    loading.value = false
+  }
}`,
    changes: '从公共入口导入接口。在 try 中等待请求完成，finally 负责结束加载，调用方仍能收到原始异常。',
    check: '让请求先挂起再失败。等待期间应保持加载，失败后停止转圈且只提示一次。成功时仍返回订单。',
    reference: 'async-and-try-catch.md'
  },
  vue: {
    task: '整理订单按钮的 Vue 3 模板和编译宏。保留已完成样式，点击时仍通过 select 事件传出订单 ID。',
    before: `-<script setup>
-const props = defineProps(['order'])
-const emit = defineEmits(['select'])
-</script>

<template>
  <button
-    class="order-btn"
-    :class="{ 'is-done': props.order.done }"
    type="button"
-    @click="emit('select', props.order.id)"
  >
-    {{ props.order.title }}
  </button>
</template>`,
    after: `<template>
  <button
+    :class="['order-btn', { 'is-done': order.done }]"
    type="button"
+    @click="emits('select', order.id)"
  >
+    {{ order.title }}
  </button>
</template>

+<script setup>
+const props = defineProps(['order'])
+const emits = defineEmits(['select'])
+</script>`,
    changes: '模板放在脚本前。模板里没有同名变量，直接读取 order 即可。用一个 :class 数组组合类名，用 emits 接收 defineEmits。',
    check: '切换 order.done，确认只有完成的订单带有 is-done。点击标题，父组件应收到一次 select 和对应的订单 ID。',
    reference: 'template-prop-access-examples.md'
  },
  css: {
    task: '调整订单页的 Less 布局。父容器高度已确定，工具栏和列表是直接子元素。工具栏换行时要完整可见，只有列表可以滚动。',
    before: `.order-page {
  height: 100%;
  .order-toolbar {
-    position: sticky;
-    top: 0;
    display: flex;
    flex-wrap: wrap;
  }
  .order-list {
-    height: calc(100% - 48px);
-    overflow: scroll;
  }
}`,
    after: `.order-page {
  height: 100%;
+  display: flex;
+  flex-direction: column;
  .order-toolbar {
    display: flex;
+    flex: none;
    flex-wrap: wrap;
  }
  .order-list {
+    overflow: auto;
+    flex: 1;
  }
}`,
    changes: '纵向 Flex 布局按工具栏实际高度分配空间。列表占满剩余高度，内容溢出时在列表内滚动，无需预估工具栏高度。',
    check: '缩窄窗口让工具栏换行，再滚到最后一条订单。工具栏应保持可见，列表底部也能完整显示。',
    reference: 'layout-examples.md'
  },
  command: {
    task: '在 Python 脚本中用 rg 搜索 src 目录。关键词可能有空格或以短横线开头，请按原文查找，区分未命中和执行失败。使用规范中的 run_command。',
    before: `-import os
-
-cmd = f"rg {keyword} src"
-if os.system(cmd) != 0:
-    print("未找到匹配项")`,
    after: `+result = run_command(
+    ["rg", "-F", "--", keyword, "src"],
+    cwd=project_root,
+    timeout_seconds=30,
+)
+if result.return_code == 0:
+    print(result.output, end="")
+elif result.return_code == 1:
+    print("未找到匹配项")
+else:
+    raise RuntimeError(result.errors)`,
    changes: '复用下方规则中的 run_command，project_root 为项目根目录的 Path 对象。-F 按原文查找，-- 结束选项解析，整个关键词作为一个参数传入。',
    check: '搜索含空格的“-draft order”。命中时输出匹配行，无匹配时提示未找到。换到没有 src 的测试目录，应报告执行错误。',
    reference: 'command-execution-examples.md'
  }
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const menu = document.querySelector('.menu-toggle')
const navigation = document.querySelector('#navigation')
const links = [...navigation.querySelectorAll('a')]
const sections = links.map(link => document.querySelector(link.hash))

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  navigation.classList.toggle('nav-open', open)
}

menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})

function updateNavigation() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  const current = atEnd ? sections.at(-1) : sections.findLast(section => section.getBoundingClientRect().top <= 120)
  for (const link of links) {
    if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

window.addEventListener('scroll', updateNavigation, { passive: true })
window.addEventListener('resize', updateNavigation)
updateNavigation()

// 滚动进入视口时逐个显现
const revealItems = document.querySelectorAll('[data-reveal]')
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  document.documentElement.classList.add('reveal-ready')
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.classList.add('in-view')
      observer.unobserve(entry.target)
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 })
  revealItems.forEach(item => observer.observe(item))
}

// 首屏插画随指针轻微视差移动
const hero = document.querySelector('.site-hero')
const stage = document.querySelector('.hero-stage')

function resetStage() {
  stage.style.setProperty('--tilt-x', '0px')
  stage.style.setProperty('--tilt-y', '0px')
}

if (hero && stage && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  hero.addEventListener('pointermove', event => {
    if (reduceMotion.matches) return
    const bounds = hero.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    stage.style.setProperty('--tilt-x', (x * 14).toFixed(2) + 'px')
    stage.style.setProperty('--tilt-y', (y * 12).toFixed(2) + 'px')
  })
  hero.addEventListener('pointerleave', resetStage)
  resetStage()
}

const dialog = document.querySelector('.skill-detail')
const closeButton = dialog.querySelector('.detail-close')
const feedback = document.querySelector('.copy-feedback')
let feedbackTimer

function invocation(key) {
  return `使用 $${skills[key].name} ${diffs[key].task}`
}

function showSkill(card) {
  const skill = skills[card.dataset.skill]
  dialog.querySelector('#detail-title').textContent = card.querySelector('strong').textContent
  dialog.querySelector('.detail-name').textContent = '$' + skill.name
  dialog.querySelector('ul').replaceChildren(...skill.rules.map(rule => {
    const item = document.createElement('li')
    item.textContent = rule
    return item
  }))
  dialog.querySelector('.detail-context').textContent = `上下文占用约 ${skill.tokens[0]} tokens，含全部引用约 ${skill.tokens[1]} tokens`
  dialog.querySelector('a').href = `https://github.com/boy-twilight-lee/coding-skill/blob/master/${skill.name}/SKILL.md`
  dialog.querySelector('#invocation').textContent = invocation(card.dataset.skill)
  dialog.append(feedback)
  dialog.showModal()
}

document.querySelectorAll('.skill-card').forEach(card => {
  card.addEventListener('click', () => showSkill(card))
})
closeButton.addEventListener('click', () => dialog.close())
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const bounds = dialog.getBoundingClientRect()
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
})
dialog.addEventListener('close', () => {
  feedback.textContent = ''
  document.body.append(feedback)
})

const exampleButtons = document.querySelectorAll('.example-options button')
const exampleBody = document.querySelector('.example-body')

function showExample(index, animate = false) {
  const example = examples[index]
  exampleButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)))
  document.querySelector('#example').textContent = example.prompt
  document.querySelector('.example-result').replaceChildren(...example.matches.map(([key, description]) => {
    const row = document.createElement('p')
    const name = document.createElement('code')
    name.textContent = '$' + skills[key].name
    row.append(name, description)
    return row
  }))
  if (animate && exampleBody && !reduceMotion.matches) {
    exampleBody.animate([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 340, easing: 'cubic-bezier(.2, .7, .2, 1)' })
  }
}

exampleButtons.forEach((button, index) => button.addEventListener('click', () => showExample(index, true)))
showExample(0)

const diffTabs = document.querySelectorAll('.diff-tabs button')
const diffBefore = document.querySelector('#diff-before')
const diffAfter = document.querySelector('#diff-after')
const diffChanges = document.querySelector('#diff-changes')
const diffSkill = document.querySelector('.diff-skill')
const diffGrid = document.querySelector('.diff-grid')
const diffPrompt = document.querySelector('#diff-prompt')
const diffCheck = document.querySelector('#diff-check')
const diffRef = document.querySelector('.diff-ref')

// 行首标记只控制高亮，复制时保留原始缩进和换行。
function renderDiffCode(container, code) {
  const lines = code.split('\n')
  container.replaceChildren(...lines.map((line, index) => {
    const row = document.createElement('span')
    const changed = /^[+-]/.test(line)
    row.className = changed ? 'diff-row diff-changed' : 'diff-row'
    row.textContent = (changed ? line.slice(1) : line) + (index < lines.length - 1 ? '\n' : '')
    return row
  }))
}

function showDiff(key, animate = false) {
  const diff = diffs[key]
  const skill = skills[key]
  diffTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.diff === key)))
  renderDiffCode(diffBefore, diff.before)
  renderDiffCode(diffAfter, diff.after)
  diffPrompt.textContent = invocation(key)
  diffChanges.textContent = diff.changes
  diffCheck.textContent = diff.check
  diffRef.firstChild.textContent = key === 'command' ? '查看 run_command 实现' : '查看规则原文'
  diffRef.href = `https://github.com/boy-twilight-lee/coding-skill/blob/master/${skill.name}/references/${diff.reference}`
  diffSkill.textContent = '$' + skill.name
  diffSkill.dataset.skill = key
  if (animate && diffGrid && !reduceMotion.matches) {
    diffGrid.animate([
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 320, easing: 'cubic-bezier(.2, .7, .2, 1)' })
  }
}

diffTabs.forEach(tab => tab.addEventListener('click', () => {
  const key = tab.dataset.diff
  showDiff(key, true)
  const url = new URL(location.href)
  url.searchParams.set('skill', key)
  url.hash = 'compare'
  history.replaceState(null, '', url)
}))
diffSkill.addEventListener('click', () => {
  document.querySelector(`.skill-card[data-skill="${diffSkill.dataset.skill}"]`)?.click()
})
const initialSkill = new URLSearchParams(location.search).get('skill')
showDiff(Object.hasOwn(diffs, initialSkill) ? initialSkill : 'ts')

const preview = document.querySelector('#prompt')
const previewButton = document.querySelector('.preview-action')
preview.textContent = installPrompt
previewButton.addEventListener('click', () => {
  preview.hidden = !preview.hidden
  previewButton.setAttribute('aria-expanded', String(!preview.hidden))
  previewButton.textContent = preview.hidden ? '展开预览' : '收起预览'
  updateNavigation()
})

async function copyText(target) {
  clearTimeout(feedbackTimer)
  try {
    await navigator.clipboard.writeText(target.textContent)
    feedback.textContent = '已复制到剪贴板'
  } catch {
    if (target.hidden) previewButton.click()
    const selection = window.getSelection()
    selection.selectAllChildren(target)
    target.scrollIntoView({ block: 'nearest' })
    feedback.textContent = '已选中文本，请手动复制'
  }
  feedbackTimer = setTimeout(() => { feedback.textContent = '' }, 2200)
}

document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', () => copyText(document.getElementById(button.dataset.copy)))
})
