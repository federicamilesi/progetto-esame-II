<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePhotoStore } from '../stores/photoStore'

const { state, clearCapture, loadFromFile } = usePhotoStore()
const router = useRouter()
const fileInput = ref(null)

const handleFile = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  clearCapture()
  const ok = await loadFromFile(file)
  if (ok) {
    router.push('/confirm')
  }
}

const triggerFile = () => {
  fileInput.value?.click()
}
</script>

<template>
  <main class="shell">
    <header class="hero">
      <div>
        <p class="eyebrow">Ready, set, create!</p>
        <h1>Carica un'immagine e passa agli effetti</h1>
        <p class="lede">Seleziona un file dal tuo dispositivo per continuare.</p>
      </div>
    </header>

    <section class="panels">
      <article class="panel">
        <header class="panel-title">Carica un'immagine</header>
        <div class="panel-body">
          <div class="placeholder" v-if="!state.capturedUrl">
            <p>Seleziona un file per continuare.</p>
          </div>
          <div v-else class="shot-frame">
            <img :src="state.capturedUrl" alt="Preview caricata" />
          </div>
        </div>
        <div class="actions">
          <button class="primary" @click="triggerFile">Carica immagine</button>
          <button class="ghost" @click="() => router.push('/edit')">Step successivo</button>
        </div>
        <input ref="fileInput" class="hidden" type="file" accept="image/*" @change="handleFile" />
        <p v-if="state.error" class="error">{{ state.error }}</p>
      </article>
    </section>
  </main>
</template>
