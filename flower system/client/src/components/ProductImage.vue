<template>
  <div :class="['product-image-wrap', size]">
    <img
      v-show="!useFallback"
      :src="src"
      :alt="alt || name"
      class="product-image"
      @error="useFallback = true"
    />
    <div v-show="useFallback" class="product-image-fallback">🌹</div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { getGoodsImageUrl } from '@/utils/goodsImage'

const props = defineProps({
  product: { type: Object, default: null },
  name: { type: String, default: '' },
  gimage: { type: String, default: '' },
  alt: { type: String, default: '' },
  size: { type: String, default: 'md' } // sm | md | lg | card
})

const useFallback = ref(false)

const src = computed(() => {
  if (props.gimage) {
    return props.gimage.startsWith('/') ? props.gimage : `/images/goods/${props.gimage}`
  }
  return getGoodsImageUrl(props.product || { gname: props.name, gimage: props.gimage })
})

watch(src, () => { useFallback.value = false })
</script>

<style scoped>
.product-image-wrap {
  overflow: hidden;
  border-radius: 6px;
  background: #fafafa;
  flex-shrink: 0;
}

.product-image-wrap.sm { width: 36px; height: 36px; }
.product-image-wrap.md { width: 56px; height: 56px; }
.product-image-wrap.lg { width: 120px; height: 120px; }
.product-image-wrap.card { width: 100%; height: 160px; border-radius: 8px; }
.product-image-wrap.hero { width: 200px; height: 200px; border-radius: 12px; }

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.product-image-fallback {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  background: #fff0f6;
}

.product-image-wrap.card .product-image-fallback { font-size: 48px; }
.product-image-wrap.hero .product-image-fallback { font-size: 80px; }
</style>
