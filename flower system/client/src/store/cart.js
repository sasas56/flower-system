import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const items = ref(JSON.parse(localStorage.getItem('cart') || '[]'))

  const totalCount = computed(() => items.value.reduce((s, i) => s + i.quantity, 0))
  const totalAmount = computed(() => items.value.reduce((s, i) => s + i.gprice * i.quantity, 0))

  function save() {
    localStorage.setItem('cart', JSON.stringify(items.value))
  }

  function add(product) {
    const existing = items.value.find(i => i.gno === product.gno)
    if (existing) {
      if (existing.quantity >= product.gstock) return false
      existing.quantity++
    } else {
      items.value.push({ ...product, quantity: 1 })
    }
    save()
    return true
  }

  function updateQty(gno, qty) {
    const item = items.value.find(i => i.gno === gno)
    if (item) { item.quantity = qty; save() }
  }

  function remove(gno) {
    items.value = items.value.filter(i => i.gno !== gno)
    save()
  }

  function clear() {
    items.value = []
    save()
  }

  return { items, totalCount, totalAmount, add, updateQty, remove, clear }
})
