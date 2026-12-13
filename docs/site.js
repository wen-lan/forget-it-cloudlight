'use strict'

const $ = selector => document.querySelector(selector)
const stills = [...document.querySelectorAll('.strip button')]
const scene = $('.scene')
const backdrop = $('.scenery')
const pad = n => String(n).padStart(2, '0')
const landscapeFocus = [66, 48, 39, 73, 45]
const pictures = stills.map((button, i) => {
  const img = i === 0 ? backdrop.firstElementChild : new Image()
  img.alt = ''
  img.style.setProperty('--focus', landscapeFocus[i] + '%')
  if (i) {
    img.src = button.querySelector('img').src
    backdrop.append(img)
  }
  return img
})
let current = 0

function show(index) {
  current = (index + stills.length) % stills.length
  const {name, time} = stills[current].dataset
  const t = Math.floor(+time)
  stills.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === current))
    pictures[i].classList.toggle('current', i === current)
  })
  $('.counter span').textContent = pad(current + 1)
  $('.counter i').style.setProperty('--pos', ((current + 1) / stills.length * 100) + '%')
  $('.scene strong').textContent = name
  $('.scene time').textContent = pad(Math.floor(t / 60)) + ':' + pad(t % 60)
  scene.href = $('.enter').getAttribute('href') + '#t=' + time
  // Keep the selection when a visitor returns from the 3D player.
  if (/^https?:$/.test(location.protocol)) history.replaceState({shot: current}, '')
}
show(history.state?.shot ?? 0)
stills.forEach((b, i) => b.addEventListener('click', () => show(i)))
$('#prev').onclick = () => show(current - 1)
$('#next').onclick = () => show(current + 1)
document.addEventListener('keydown', e => {
  if ($('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    show(current + (e.key === 'ArrowRight' ? 1 : -1))
    if (stills.includes(document.activeElement)) stills[current].focus()
  }
})

const video = $('video')
const cinema = $('#cinema')
const watch = $('.watch')
watch.addEventListener('click', event => {
  if (!cinema.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  cinema.showModal()
  if (!video.src) video.src = watch.href
  video.play().catch(() => { /* Native controls allow manual playback. */ })
})
video.onerror = () => { $('#fallback').hidden = false }
cinema.onclose = () => video.pause()
window.addEventListener('pagehide', () => video.pause())
$('#about').onclick = () => $('#notes').showModal()
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) dialog.close()
  })
}

const expand = $('#expand')
if (document.fullscreenEnabled) {
  expand.hidden = false
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { expand.hidden = true }
  }
  document.onfullscreenchange = () => {
    const on = !!document.fullscreenElement
    expand.title = on ? '退出全屏' : '进入全屏'
    expand.setAttribute('aria-label', expand.title)
    $('#expand path').setAttribute('d', on
      ? 'M3 9h5V4m8 0v5h5m0 6h-5v5M8 20v-5H3'
      : 'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5')
  }
}
