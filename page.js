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

const work = document.querySelector('#work')
const nav = document.querySelectorAll('nav a')
function syncNav() {
  const atEnd = scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 3
  const reading = work.getBoundingClientRect().top <= 130 || atEnd
  const active = nav[reading ? 1 : 0]
  if (active.hasAttribute('aria-current')) return
  nav.forEach(link => link.removeAttribute('aria-current'))
  active.setAttribute('aria-current', 'location')
}
window.addEventListener('scroll', syncNav, { passive: true })
window.addEventListener('resize', syncNav)
window.addEventListener('load', syncNav)

// Keep older bookmarks pointing to the work list.
if (location.hash === '#publications') work.scrollIntoView({behavior:'instant'})

for (const button of document.querySelectorAll('.authors-toggle')) {
  const rest = document.getElementById(button.getAttribute('aria-controls'))
  rest.hidden = true
  button.hidden = false
  button.addEventListener('click', () => {
    const expanded = rest.hidden
    rest.hidden = !expanded
    button.setAttribute('aria-expanded', expanded)
    button.textContent = expanded ? 'Show less' : 'et al.'
    syncNav()
  })
}
