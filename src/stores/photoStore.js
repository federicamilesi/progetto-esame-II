import { reactive } from 'vue'
import { fx } from 'glfx-es6'

const asciiChars = '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/|()1{}[]?-_+~<>i!lI;:,"^`. '

const state = reactive({
  error: '',
  capturedUrl: '',
  editedPreview: '',
  filters: {
    pixelSize: 6,
    brightness: 0,
    contrast: 1,
    saturation: 1,
    asciiDensity: 0.5,
    sepia: 0,
    invert: 0,
    blur: 0,
  },
})

let fxCanvas = null

const ensureFxCanvas = () => {
  if (!fxCanvas) {
    fxCanvas = fx.canvas()
  }
  return fxCanvas
}

const capturePhoto = (videoEl, canvasEl) => {
  if (!videoEl || !canvasEl) return null
  const w = videoEl.videoWidth
  const h = videoEl.videoHeight
  if (!w || !h) return null
  canvasEl.width = w
  canvasEl.height = h
  const ctx = canvasEl.getContext('2d')
  ctx.drawImage(videoEl, 0, 0, w, h)
  state.capturedUrl = canvasEl.toDataURL('image/png')
  return state.capturedUrl
}

const clearCapture = () => {
  state.capturedUrl = ''
  state.editedPreview = ''
}

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

const applyCanvasFilters = (canvas, ctx, width, height) => {
  // Brightness e Contrast via canvas
  if (state.filters.brightness !== 0 || state.filters.contrast !== 1) {
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    const brightness = state.filters.brightness / 100
    const contrast = state.filters.contrast

    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, Math.min(255, (data[i] - 128) * contrast + 128 + brightness * 255))
      data[i + 1] = Math.max(0, Math.min(255, (data[i + 1] - 128) * contrast + 128 + brightness * 255))
      data[i + 2] = Math.max(0, Math.min(255, (data[i + 2] - 128) * contrast + 128 + brightness * 255))
    }
    ctx.putImageData(imageData, 0, 0)
  }

  // Saturation via canvas
  if (state.filters.saturation !== 1) {
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    const sat = state.filters.saturation

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const gray = r * 0.299 + g * 0.587 + b * 0.114

      data[i] = Math.round(gray + (r - gray) * sat)
      data[i + 1] = Math.round(gray + (g - gray) * sat)
      data[i + 2] = Math.round(gray + (b - gray) * sat)
    }
    ctx.putImageData(imageData, 0, 0)
  }

  // Sepia effect
  if (state.filters.sepia > 0) {
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    const sepia = state.filters.sepia

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const gray = r * 0.299 + g * 0.587 + b * 0.114

      data[i] = Math.min(255, gray + 100 * sepia)
      data[i + 1] = Math.min(255, gray + 50 * sepia)
      data[i + 2] = Math.max(0, gray - 100 * sepia)
    }
    ctx.putImageData(imageData, 0, 0)
  }

  // Invert effect
  if (state.filters.invert > 0) {
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    const invert = state.filters.invert

    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.round(data[i] * (1 - invert) + (255 - data[i]) * invert)
      data[i + 1] = Math.round(data[i + 1] * (1 - invert) + (255 - data[i + 1]) * invert)
      data[i + 2] = Math.round(data[i + 2] * (1 - invert) + (255 - data[i + 2]) * invert)
    }
    ctx.putImageData(imageData, 0, 0)
  }

  // Blur effect via canvas
  if (state.filters.blur > 0) {
    // Simple box blur approximation
    const blurRadius = Math.max(1, Math.round(state.filters.blur))
    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        for (let c = 0; c < 3; c++) {
          const idx = (y * width + x) * 4 + c
          const val1 = data[(y * width + (x - 1)) * 4 + c]
          const val2 = data[((y - 1) * width + x) * 4 + c]
          const val3 = data[((y + 1) * width + x) * 4 + c]
          const val4 = data[(y * width + (x + 1)) * 4 + c]
          data[idx] = (val1 + val2 + val3 + val4) / 4
        }
      }
    }
    ctx.putImageData(imageData, 0, 0)
  }
}

const overlayAscii = (ctx, width, height) => {
  const sample = Math.max(6, Math.round(20 - state.filters.asciiDensity * 15))
  const imgData = ctx.getImageData(0, 0, width, height)
  const data = imgData.data
  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.fillRect(0, 0, width, height)
  ctx.font = `${sample}px "Courier New", monospace`
  ctx.fillStyle = '#e6e6e6'
  ctx.textBaseline = 'top'
  for (let y = 0; y < height; y += sample) {
    for (let x = 0; x < width; x += sample) {
      const idx = (y * width + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const avg = (r + g + b) / 3
      const charIndex = Math.floor((avg / 255) * (asciiChars.length - 1))
      const char = asciiChars[asciiChars.length - 1 - charIndex]
      ctx.fillText(char, x, y)
    }
  }
  ctx.restore()
}

const runPixelAndAscii = async (image) => {
  const img = await loadImage(typeof image === 'string' ? image : image.src)
  const targetWidth = 720
  const ratio = img.height / img.width
  const width = targetWidth
  const height = Math.round(targetWidth * ratio)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  ctx.drawImage(img, 0, 0, width, height)

  // Apply canvas filters (brightness, contrast, saturation, sepia, invert, blur)
  applyCanvasFilters(canvas, ctx, width, height)

  const blockSize = Math.max(1, state.filters.pixelSize)
  ctx.imageSmoothingEnabled = false
  const scaledW = Math.max(1, Math.floor(width / blockSize))
  const scaledH = Math.max(1, Math.floor(height / blockSize))
  const tmp = document.createElement('canvas')
  tmp.width = scaledW
  tmp.height = scaledH
  const tctx = tmp.getContext('2d')
  tctx.imageSmoothingEnabled = false
  tctx.drawImage(canvas, 0, 0, scaledW, scaledH)
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(tmp, 0, 0, scaledW, scaledH, 0, 0, width, height)

  if (state.filters.asciiDensity > 0) {
    overlayAscii(ctx, width, height)
  }

  return canvas.toDataURL('image/png')
}

const applyEffects = async () => {
  if (!state.capturedUrl) return null
  try {
    const base = await loadImage(state.capturedUrl)
    const processed = await runPixelAndAscii(base)
    state.editedPreview = processed
    return processed
  } catch (err) {
    console.error('Errore durante l\'applicazione dei filtri:', err)
    state.error = 'Impossibile applicare gli effetti, prova a scattare di nuovo.'
    return null
  }
}

export const usePhotoStore = () => ({
  state,
  capturePhoto,
  clearCapture,
  applyEffects,
  loadFromFile: async (file) => {
    if (!file) return false
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        state.capturedUrl = reader.result
        resolve(true)
      }
      reader.onerror = () => {
        state.error = 'Impossibile caricare il file, riprova.'
        reject(false)
      }
      reader.readAsDataURL(file)
    })
  },
})
