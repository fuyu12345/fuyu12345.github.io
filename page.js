'use strict'

const root = document.documentElement
const theme = document.querySelector('#theme')
function setMode(dark) {
  root.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', dark)
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
  document.querySelector('[name=theme-color]').content = dark ? '#101722' : '#ffffff'
}
theme.hidden = false
setMode(root.dataset.theme === 'dark')
theme.addEventListener('click', () => {
  setMode(root.dataset.theme !== 'dark')
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
})

const publications = document.querySelector('#publications')
const nav = document.querySelectorAll('nav a')
function syncNav() {
  const atEnd = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 3
  const reading = publications.getBoundingClientRect().top <= 130 || atEnd
  const active = nav[reading ? 1 : 0]
  if (active.hasAttribute('aria-current')) return
  nav.forEach(link => link.removeAttribute('aria-current'))
  active.setAttribute('aria-current', 'location')
}
window.addEventListener('scroll', syncNav, { passive: true })
window.addEventListener('resize', syncNav)
window.addEventListener('load', syncNav)

const filter = document.querySelector('.filter')
const articles = [...document.querySelectorAll('article')]
filter.hidden = false
filter.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  for (const option of filter.children) option.setAttribute('aria-pressed', option === button)
  let visible = 0
  for (const paper of articles) {
    paper.hidden = button.value === 'first' && !authorList(paper).startsWith('Yu Fu,')
    if (!paper.hidden) visible++
  }
  document.querySelector('#result').textContent = visible + ' publications shown'
  publications.scrollIntoView({behavior: 'instant'})
  syncNav()
})
function authorList(paper) {
  return (paper.querySelector('.full') || paper.querySelector('.authors')).textContent.trim().replaceAll('\u00a0', ' ')
}
for (const button of document.querySelectorAll('.expand-authors')) {
  const short = button.parentElement.querySelector('.short')
  const full = button.parentElement.querySelector('.full')
  button.hidden = short.hidden = false
  full.hidden = true
  button.addEventListener('click', () => {
    const opening = full.hidden
    full.hidden = !opening
    short.hidden = opening
    button.setAttribute('aria-expanded', opening)
    button.textContent = opening ? 'Show less' : 'et al.'
    syncNav()
  })
}

// Citations share the same title, complete author list and venue as each entry.
const citation = document.querySelector('#citation')
const pre = citation.querySelector('pre')
const statusText = citation.querySelector('[role=status]')
function bibtex(article) {
  const title = article.querySelector('h3 a')
  const [venue, year] = article.querySelector('.venue').textContent.split(' ')
  const people = authorList(article).split(', ')
  const book = {
    ICLR: 'International Conference on Learning Representations',
    COLM: 'Conference on Language Modeling'
  }[venue]
  const type = book ? 'inproceedings' : 'misc'
  const id = people[0].split(' ').pop().toLowerCase() + year + article.id.replaceAll('-', '')
  const lines = ['@' + type + '{' + id + ',',
    '  title = {{' + title.textContent + '}},',
    '  author = {' + people.join(' and ') + '},']
  if (book) lines.push('  booktitle = {' + book + '},')
  if (venue === 'OpenReview') lines.push('  howpublished = {OpenReview},')
  if (title.hostname === 'arxiv.org') {
    lines.push('  archivePrefix = {arXiv},', '  eprint = {' + title.pathname.split('/').pop().split('v')[0] + '},')
  }
  lines.push('  year = {' + year + '},', '  url = {' + title.href + '}', '}')
  return lines.join('\n')
}
for (const button of document.querySelectorAll('.cite')) {
  const paper = button.closest('article')
  button.hidden = false
  button.addEventListener('click', () => {
    pre.textContent = bibtex(paper)
    statusText.textContent = ''
    citation.showModal()
    pre.scrollTop = 0
  })
}
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(pre.textContent)
    statusText.textContent = 'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(pre)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    statusText.textContent = 'Text selected. Press ⌘C or Ctrl+C.'
  }
})

const photo = document.querySelector('#photo')
const portrait = document.querySelector('.portrait a')
portrait.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  photo.showModal()
})
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}
