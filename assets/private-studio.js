const sketch = document.querySelector('#pc-sketch')
const stage = document.querySelector('.pc-stage')
const undo = document.querySelector('#pc-undo')
const clear = document.querySelector('#pc-clear')
const save = document.querySelector('#pc-save')
const namespace = 'http://www.w3.org/2000/svg'
let drawing
let tool = 'pencil'
const history = []
const future = []
const redo = document.querySelector('#pc-redo')
const ink = document.querySelector('#pc-custom-ink')

function updateTools() {
  undo.disabled = !history.length
  redo.disabled = !future.length
  clear.disabled = save.disabled = !sketch.childElementCount
  sketch.parentElement.classList.toggle('has-drawing', sketch.childElementCount > 0)
}

function commit(previous) {
  if (previous === sketch.innerHTML) return
  history.push(previous)
  if (history.length > 30) history.shift()
  future.length = 0
  updateTools()
}

function position(event) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(sketch.getScreenCTM().inverse())
}

for (const id of ['pencil', 'eraser', 'shape']) {
  document.querySelector('#pc-' + id).addEventListener('click', () => {
    tool = id
    for (const name of ['pencil', 'eraser', 'shape']) {
      document.querySelector('#pc-' + name).setAttribute('aria-pressed', String(name === tool))
    }
    sketch.dataset.tool = tool
  })
}

document.querySelector('#pc-guide').addEventListener('click', (event) => {
  const enabled = stage.dataset.guide !== 'on'
  stage.dataset.guide = enabled ? 'on' : 'off'
  event.currentTarget.setAttribute('aria-pressed', String(enabled))
})

function erase(event) {
  const target = document.elementFromPoint(event.clientX, event.clientY)
  if (target?.parentElement === sketch) target.remove()
}

sketch.addEventListener('pointerdown', (event) => {
  if (drawing || event.button !== 0) return
  const point = position(event)
  const previous = sketch.innerHTML
  const shape = tool === 'eraser' ? null : document.createElementNS(namespace, tool === 'shape' ? 'rect' : 'path')
  if (shape) {
    shape.setAttribute('fill', 'none')
    shape.setAttribute('stroke', ink.value)
    shape.setAttribute('stroke-width', document.querySelector('#pc-weight').value)
    shape.setAttribute('stroke-linecap', 'round')
    shape.setAttribute('stroke-linejoin', 'round')
    if (tool === 'pencil') shape.setAttribute('d', `M${point.x} ${point.y}l.01 0`)
    sketch.append(shape)
  } else {
    erase(event)
  }
  sketch.setPointerCapture(event.pointerId)
  drawing = { id: event.pointerId, point, shape, previous, tool }
})

sketch.addEventListener('pointermove', (event) => {
  if (drawing?.id !== event.pointerId) return
  if (drawing.tool === 'eraser') {
    erase(event)
    return
  }
  const point = position(event)
  if (drawing.tool === 'shape') {
    const from = drawing.point
    drawing.shape.setAttribute('x', Math.min(point.x, from.x))
    drawing.shape.setAttribute('y', Math.min(point.y, from.y))
    drawing.shape.setAttribute('width', Math.abs(point.x - from.x))
    drawing.shape.setAttribute('height', Math.abs(point.y - from.y))
    return
  }
  const samples = event.getCoalescedEvents?.()
  const additions = (samples?.length ? samples : [event]).map((sample) => {
    const point = position(sample)
    return `L${point.x.toFixed(1)} ${point.y.toFixed(1)}`
  })
  drawing.shape.setAttribute('d', drawing.shape.getAttribute('d') + additions.join(''))
})

for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  sketch.addEventListener(type, (event) => {
    if (drawing?.id !== event.pointerId) return
    if (drawing.tool === 'shape' && !Number(drawing.shape.getAttribute('width'))) drawing.shape.remove()
    commit(drawing.previous)
    drawing = undefined
  })
}

undo.addEventListener('click', () => {
  if (!history.length) return
  future.push(sketch.innerHTML)
  sketch.innerHTML = history.pop()
  updateTools()
})

redo.addEventListener('click', () => {
  if (!future.length) return
  history.push(sketch.innerHTML)
  sketch.innerHTML = future.pop()
  updateTools()
})

clear.addEventListener('click', () => {
  const previous = sketch.innerHTML
  sketch.replaceChildren()
  commit(previous)
})

for (const color of document.querySelectorAll('[name="pc-ink"]')) {
  color.addEventListener('change', () => { if (color.checked) ink.value = color.value })
}
ink.addEventListener('input', () => {
  for (const preset of document.querySelectorAll('[name="pc-ink"]')) preset.checked = preset.value === ink.value
})

save.addEventListener('click', () => {
  const copy = sketch.cloneNode(true)
  copy.setAttribute('width', '800')
  copy.setAttribute('height', '500')
  const background = document.createElementNS(namespace, 'rect')
  background.setAttribute('width', '800')
  background.setAttribute('height', '500')
  background.setAttribute('fill', '#f2f2f0')
  copy.prepend(background)
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'mi-boceto-private-clients.svg'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
})

const choices = document.querySelectorAll('[name="pc-style"]')
const contact = document.querySelector('#private-application > .editorial-button')
const originalContact = contact.getAttribute('href')
for (const choice of choices) {
  choice.addEventListener('change', () => {
    if (!choice.checked) return
    stage.dataset.scene = choice.dataset.scene
    stage.dataset.guide = 'on'
    document.querySelector('#pc-guide').setAttribute('aria-pressed', 'true')
    document.querySelector('#pc-title-stamp').style.background = { night: 'var(--editorial-accent)', motion: '#f5b384', collection: '#b6cff8' }[choice.dataset.scene]
    document.querySelector('#pc-board-style').textContent = choice.value
    document.querySelector('#pc-style-caption').textContent = choice.dataset.caption
    const url = new URL(originalContact)
    url.searchParams.set('text', `Hola, quiero consultar una colaboración con Private Clients. Me interesa el estilo «${choice.value}».`)
    contact.href = url.href
  })
}

if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  sketch.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || drawing || stage.dataset.guide !== 'on') return
    const bounds = sketch.getBoundingClientRect()
    stage.style.setProperty('--yaw', `${(event.clientX / bounds.width - bounds.left / bounds.width - .5) * 16}deg`)
    stage.style.setProperty('--pitch', `${(.5 - (event.clientY - bounds.top) / bounds.height) * 10}deg`)
  })
  sketch.addEventListener('pointerleave', () => {
    stage.style.removeProperty('--yaw')
    stage.style.removeProperty('--pitch')
  })
}
