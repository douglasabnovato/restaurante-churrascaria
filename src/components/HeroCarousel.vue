<!-- Carrossel do topo com botão de pausa e respeito a "reduzir movimento" (WCAG 2.2.2) -->
<template>
  <section class="relative w-full h-[200px] overflow-hidden bg-black" aria-roledescription="carrossel" aria-label="Destaques da casa">
    <div v-for="(slide, index) in slides" :key="index" class="absolute inset-0 transition-opacity duration-700 ease-in-out"
      :class="currentSlide === index ? 'opacity-100 z-10' : 'opacity-0 z-0'" :aria-hidden="currentSlide !== index">
      <img :src="slide.image" alt="" class="w-full h-full object-cover opacity-85" :loading="index === 0 ? 'eager' : 'lazy'" :fetchpriority="index === 0 ? 'high' : 'low'" width="700" height="200" />
    </div>
    <!-- Uma legenda só, fora da transição: antes duas frases apareciam sobrepostas durante a troca -->
    <p class="absolute z-20 bottom-3 left-4 right-14 text-white font-bold text-sm bg-black/60 px-3 py-1.5 rounded-md">{{ slides[currentSlide].caption }}</p>
    <button type="button" class="absolute z-20 bottom-3 right-3 w-9 h-9 rounded-full bg-black/60 text-white" :aria-label="playing ? 'Pausar destaques' : 'Continuar destaques'" @click="toggle">
      {{ playing ? '❚❚' : '▶' }}
    </button>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const slides = [
  /* A 1ª imagem é o elemento do LCP: vem do próprio site (public/carrossel-1.webp, foto do Unsplash, licença no README), com preload no index.html (#23) */
  { image: `${import.meta.env.BASE_URL}carrossel-1.webp`, caption: "Carnes nobres preparadas diariamente na brasa" },
  { image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=480&q=60", caption: "Buffet de saladas e pratos quentes variados" },
  { image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=480&q=60", caption: "Self-service com churrasco e sem balança" },
]

const currentSlide = ref(0)
const playing = ref(false)
let timer: number | undefined

/* Inicia ou para a troca automática */
const start = () => { timer = window.setInterval(() => { currentSlide.value = (currentSlide.value + 1) % slides.length }, 5000); playing.value = true }
const stop = () => { clearInterval(timer); playing.value = false }
const toggle = () => (playing.value ? stop() : start())

onMounted(() => { if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) start() })
onUnmounted(stop)
</script>
<!-- Fim de HeroCarousel.vue -->
