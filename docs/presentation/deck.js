// The deck engine. Slides are <section class="slide">.
//
// Next: → , Space, PageDown, or a click on the right half. Back: ← , PageUp, or a click on the
// left half. Home / End. 1–9 jump to a chapter. N shows the speaker notes. The slide number is
// kept in the address, so a slide can be linked.
//
// Chapters: the first slide of a chapter has data-chapter="3" and data-chapter-title="Skills".
// The rail at the top is built from them, and marks the chapter the current slide is in.
//
// Steps inside a slide: <section class="slide" data-steps="7"> takes 7 presses before the deck
// moves on, and fires `deck:step` on the slide (detail.step = 0…7). Entering it forward starts
// at 0; entering it backward starts at the end. A click on an element with `data-click-next`
// always goes forward.
//
// Prompt maps (.slide.promptmap): data-order lists what each press lights, for example
// "persona purpose tools" or, to light several at once, "persona+triggers purpose". The number
// of steps comes from it.
//
// Live previews: an <iframe data-src="…"> inside a slide loads when its slide is first shown,
// and is scaled to its frame's width.
;(() => {
  const slides = [...document.querySelectorAll('.slide')]
  if (!slides.length) return

  // ── chapters and the rail
  let chapterOf = 0
  const chapters = []
  slides.forEach((s, k) => {
    if (s.dataset.chapter) {
      chapterOf = Number(s.dataset.chapter)
      chapters.push({ n: chapterOf, title: s.dataset.chapterTitle || '', at: k })
    }
    s.dataset.in = String(chapterOf)
  })
  const rail = document.createElement('header')
  rail.className = 'rail'
  rail.innerHTML =
    `<div class="brand"><i></i>ControlUp <span>· ${document.body.dataset.deck || ''}</span></div>` +
    `<nav aria-label="Chapters">${chapters
      .map((c) => `<button type="button" data-at="${c.at}" data-n="${c.n}"><span class="n">0${c.n}</span><span class="t">${c.title}</span></button>`)
      .join('')}</nav><span class="count" aria-live="polite"></span><i class="bar"></i>`
  document.body.prepend(rail)
  const count = rail.querySelector('.count')
  const bar = rail.querySelector('.bar')
  const railButtons = [...rail.querySelectorAll('button')]

  // ── prompt maps
  slides.filter((s) => s.classList.contains('promptmap')).forEach((s) => {
    const order = s.dataset.order.split(' ').map((g) => g.split('+'))
    s.dataset.steps = String(order.length)
    const notes = [...s.querySelectorAll('.pm-notes > li')].map((li) => li.innerHTML)
    const added = new Set([...s.querySelectorAll('.pm-add')].map((a) => a.dataset.el))
    s.querySelectorAll('.pm-item').forEach((it) => it.classList.toggle('added', added.has(it.dataset.el)))
    const note = s.querySelector('.pm-note')
    const hint = s.querySelector('.pm-hint')
    const head = s.querySelector('.pm-addhead')
    const render = (n) => {
      const on = new Set(order.slice(0, n).flat())
      s.querySelectorAll('[data-el]').forEach((el) => el.classList.toggle('lit', on.has(el.dataset.el)))
      if (head) head.classList.toggle('lit', [...on].some((el) => added.has(el)))
      note.innerHTML = `<span>${notes[n] || ''}</span>` // one flex child, so the spaces around <strong> survive
      note.classList.toggle('done', n > 0 && order[n - 1].some((el) => added.has(el)))
      if (hint) hint.hidden = n >= order.length
    }
    s.addEventListener('deck:step', (e) => render(e.detail.step))
    render(0)
  })

  // ── live previews
  const fit = () =>
    document.querySelectorAll('.slide.active .frame iframe').forEach((f) => {
      const scale = f.parentElement.clientWidth / 1440
      f.style.transform = `scale(${scale})`
      f.parentElement.style.height = `${900 * scale}px`
    })
  const wake = (s) => {
    s.querySelectorAll('iframe[data-src]').forEach((f) => {
      f.src = f.dataset.src
      f.removeAttribute('data-src')
    })
    fit()
  }
  window.addEventListener('resize', fit)

  // ── moving
  const stepsOf = (s) => parseInt(s.dataset.steps || '0', 10) || 0
  const fromHash = () => Math.min(slides.length - 1, Math.max(0, parseInt(location.hash.slice(1) || '1', 10) - 1))
  let i = fromHash()
  let step = 0
  function setStep(n) {
    step = n
    if (stepsOf(slides[i])) slides[i].dispatchEvent(new CustomEvent('deck:step', { detail: { step } }))
  }
  function show(n, atEnd) {
    i = Math.max(0, Math.min(slides.length - 1, n))
    slides.forEach((s, k) => s.classList.toggle('active', k === i))
    bar.style.width = `${((i + 1) / slides.length) * 100}%`
    count.textContent = `${i + 1} / ${slides.length}`
    const inChapter = slides[i].dataset.in
    railButtons.forEach((b) => {
      const on = b.dataset.n === inChapter
      b.classList.toggle('on', on)
      if (on) b.setAttribute('aria-current', 'true')
      else b.removeAttribute('aria-current')
    })
    if (location.hash !== `#${i + 1}`) history.replaceState(null, '', `#${i + 1}`)
    wake(slides[i])
    setStep(atEnd ? stepsOf(slides[i]) : 0)
  }
  function next() {
    if (step < stepsOf(slides[i])) setStep(step + 1)
    else if (i < slides.length - 1) show(i + 1)
  }
  function prev() {
    if (step > 0) setStep(step - 1)
    else if (i > 0) show(i - 1, true)
  }

  railButtons.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.at))))
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); next() }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); prev() }
    else if (e.key === 'Home') show(0)
    else if (e.key === 'End') show(slides.length - 1)
    else if (e.key === 'n' || e.key === 'N') document.body.classList.toggle('show-notes')
    else if (/^[1-9]$/.test(e.key)) {
      const c = chapters.find((ch) => ch.n === Number(e.key))
      if (c) show(c.at)
    }
  })
  document.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, label, .rail')) return
    if (e.target.closest('[data-click-next]') || e.clientX >= innerWidth / 2) next()
    else prev()
  })
  window.addEventListener('hashchange', () => { if (fromHash() !== i) show(fromHash()) })
  show(i)
})()
