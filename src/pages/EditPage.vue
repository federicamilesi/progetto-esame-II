<script setup>
import { onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePhotoStore } from '../stores/photoStore'

const { state, applyEffects, clearCapture } = usePhotoStore()
const router = useRouter()

const hydrate = async () => {
  if (!state.capturedUrl) {
    router.replace('/capture')
    return
  }
  await applyEffects()
}

onMounted(() => {
  hydrate()
})

watch(
  () => ({ ...state.filters }),
  () => {
    if (state.capturedUrl) {
      applyEffects()
    }
  },
  { deep: true }
)

const handleRetake = () => {
  clearCapture()
  router.replace('/capture')
}
</script>

<template>
  <main class="shell">
    <header class="hero">
      <div>
        <p class="eyebrow">Step 2</p>
        <h1>Applica gli effetti</h1>
        <p class="lede">Regola pixel, luce e ASCII. Se vuoi, puoi tornare indietro e rifare la foto.</p>
      </div>
    </header>

    <section class="panels">
      <article class="panel wide">
        <header class="panel-title">Laboratorio</header>
        <div class="edit-grid">
          <div class="controls">
            <label>
              Pixel size
              <input type="range" min="2" max="30" v-model.number="state.filters.pixelSize" />
            </label>
            <label>
              Brightness
              <input type="range" min="-50" max="50" v-model.number="state.filters.brightness" />
            </label>
            <label>
              Contrast
              <input type="range" min="0.5" max="2" step="0.05" v-model.number="state.filters.contrast" />
            </label>
            <label>
              Saturation
              <input type="range" min="0" max="2" step="0.05" v-model.number="state.filters.saturation" />
            </label>
            <label>
              Sepia
              <input type="range" min="0" max="1" step="0.05" v-model.number="state.filters.sepia" />
            </label>
            <label>
              Invert
              <input type="range" min="0" max="1" step="0.05" v-model.number="state.filters.invert" />
            </label>
            <label>
              Blur
              <input type="range" min="0" max="5" step="0.1" v-model.number="state.filters.blur" />
            </label>
            <label>
              ASCII density
              <input type="range" min="0" max="1" step="0.05" v-model.number="state.filters.asciiDensity" />
            </label>
            <button class="ghost" @click="handleRetake">Riscatta</button>
          </div>
          <div class="preview">
            <div v-if="state.editedPreview" class="shot-frame">
              <img :src="state.editedPreview" alt="Anteprima effetti" />
            </div>
            <div v-else class="placeholder">
              <p>Conferma uno scatto per iniziare.</p>
            </div>
          </div>
        </div>
        <p v-if="state.error" class="error">{{ state.error }}</p>
      </article>
    </section>
  </main>
</template>
