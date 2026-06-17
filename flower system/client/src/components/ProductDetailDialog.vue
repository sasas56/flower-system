<template>
  <el-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" :title="product?.gname" width="520px">
    <div v-if="product" class="detail">
      <ProductImage :product="product" size="lg" class="detail-img-wrap" />
      <el-descriptions :column="1" border size="small">
        <el-descriptions-item label="分类">{{ product.gtype }}</el-descriptions-item>
        <el-descriptions-item label="售价"><span class="price">¥ {{ product.gprice?.toFixed(2) }}</span></el-descriptions-item>
        <el-descriptions-item label="库存">{{ product.gstock > 0 ? `${product.gstock} 件可售` : '暂时缺货' }}</el-descriptions-item>
        <el-descriptions-item label="简介">{{ product.gintro || '暂无简介' }}</el-descriptions-item>
      </el-descriptions>
      <div class="qty-row">
        <span>数量：</span>
        <el-input-number v-model="qty" :min="1" :max="product.gstock" size="small" />
      </div>
    </div>
    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">关闭</el-button>
      <el-button type="primary" :disabled="!product?.gstock" @click="handleAdd">加入购物车</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import ProductImage from '@/components/ProductImage.vue'

const props = defineProps({ modelValue: Boolean, product: Object })
const emit = defineEmits(['update:modelValue', 'add-cart'])
const qty = ref(1)

watch(() => props.product, () => { qty.value = 1 })

function handleAdd() {
  if (!props.product) return
  for (let i = 0; i < qty.value; i++) emit('add-cart', props.product)
  emit('update:modelValue', false)
}
</script>

<style scoped>
.detail-img-wrap { margin: 0 auto 16px; }
.price { color:#f5222d; font-size:18px; font-weight:600; }
.qty-row { margin-top:16px; display:flex; align-items:center; gap:12px; }
</style>
