<template>
  <div class="customer-home">
    <div class="hero-banner">
      <div class="hero-overlay">
        <div class="hero-text">
          <p class="hero-tag">花之语 · 精选花艺</p>
          <h1>遇见美好 · 遇见花</h1>
          <p class="hero-desc">精选新鲜花材 · 用心传递每一份心意</p>
          <el-button type="primary" round size="large" class="hero-btn" @click="$router.push('/customer/browse')">
            立即选购
          </el-button>
        </div>
        <div class="hero-carousel-wrap">
          <el-carousel
            height="320px"
            :interval="4500"
            arrow="hover"
            indicator-position="outside"
            class="hero-carousel"
          >
            <el-carousel-item v-for="slide in bannerSlides" :key="slide.src">
              <div class="carousel-slide">
                <img :src="slide.src" :alt="slide.title" class="carousel-img" />
                <div class="slide-caption">{{ slide.title }}</div>
              </div>
            </el-carousel-item>
          </el-carousel>
        </div>
      </div>
    </div>

    <div class="features">
      <div v-for="f in features" :key="f.title" class="feature-card">
        <span class="f-icon">{{ f.icon }}</span>
        <div class="f-title">{{ f.title }}</div>
        <div class="f-desc">{{ f.desc }}</div>
      </div>
    </div>

    <div class="section">
      <div class="section-header">
        <h2>热门推荐</h2>
        <router-link to="/customer/browse" class="more">查看更多 ></router-link>
      </div>
      <div class="product-grid">
        <div v-for="p in hotProducts" :key="p.gno" class="product-card" @click="openDetail(p)">
          <ProductImage :product="p" size="card" class="p-img-wrap" />
          <div class="p-name">{{ p.gname }}</div>
          <div class="p-bottom">
            <span class="p-price">¥{{ p.gprice?.toFixed(2) }}</span>
            <el-button circle type="primary" size="small" @click.stop="addCart(p)">
              <el-icon><ShoppingCart /></el-icon>
            </el-button>
          </div>
        </div>
      </div>
    </div>

    <ProductDetailDialog v-model="detailVisible" :product="currentProduct" @add-cart="addCart" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { customerApi } from '@/api'
import { useCartStore } from '@/store/cart'
import { ElMessage } from 'element-plus'
import ProductDetailDialog from '@/components/ProductDetailDialog.vue'
import ProductImage from '@/components/ProductImage.vue'

const cartStore = useCartStore()
const hotProducts = ref([])
const detailVisible = ref(false)
const currentProduct = ref(null)

const bannerSlides = [
  { src: '/images/banner/2EEEE7BD4E81DCCEDA812C67FCE7B36D.png', title: '粉黛佳人 · 温柔浪漫' },
  { src: '/images/banner/86EC9CD645ECE256C167B950A4658EDE.jpg', title: '浪漫花束 · 缤纷心意' },
  { src: '/images/banner/3346C6949305DE645FDB4977A823C875.png', title: '向阳而生 · 明媚温暖' }
]

const features = [
  { icon: '🌸', title: '新鲜花材', desc: '每日新鲜直采' },
  { icon: '🎁', title: '精美包装', desc: '专业花艺设计' },
  { icon: '🚚', title: '同城配送', desc: '快速送达' },
  { icon: '🛡️', title: '售后保障', desc: '贴心服务' }
]

function openDetail(p) { currentProduct.value = p; detailVisible.value = true }
function addCart(p) {
  if (cartStore.add(p)) ElMessage.success('已加入购物车')
  else ElMessage.warning('库存不足')
}

onMounted(async () => {
  const res = await customerApi.getHome()
  hotProducts.value = res.data.hotProducts
})
</script>

<style scoped>
.hero-banner {
  border-radius: 12px;
  margin-bottom: 24px;
  overflow: hidden;
  background: linear-gradient(135deg, #fff5f8 0%, #fce4ec 50%, #ffffff 100%);
  box-shadow: 0 4px 20px rgba(252, 182, 203, 0.25);
  border: 1px solid rgba(255, 192, 203, 0.35);
}

.hero-overlay {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 36px 40px 28px;
  gap: 32px;
  min-height: 360px;
}

.hero-text {
  flex: 0 0 340px;
  color: #2c2c54;
}

.hero-tag {
  display: inline-block;
  font-size: 13px;
  color: #7a7fdc;
  letter-spacing: 2px;
  margin-bottom: 12px;
  padding: 4px 12px;
  border: 1px solid rgba(122, 127, 220, 0.35);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.85);
}

.hero-text h1 {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 12px;
  color: #2c2c54;
  background: none;
  -webkit-text-fill-color: #2c2c54;
}

.hero-desc {
  color: #666;
  font-size: 15px;
  margin-bottom: 28px;
  line-height: 1.6;
}

.hero-btn {
  background: #7a7fdc;
  border-color: #7a7fdc;
  padding: 12px 32px;
  font-size: 15px;
}

.hero-btn:hover {
  background: #6c5ce7;
  border-color: #6c5ce7;
}

.hero-carousel-wrap {
  flex: 1;
  max-width: 480px;
  min-width: 0;
}

.hero-carousel {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(252, 182, 203, 0.2);
  border: 1px solid rgba(255, 228, 235, 0.9);
}

.hero-carousel :deep(.el-carousel__container) {
  background: linear-gradient(180deg, #fff0f6 0%, #ffffff 100%);
}

.hero-carousel :deep(.el-carousel__arrow) {
  background: rgba(122, 127, 220, 0.9);
  border: none;
}

.hero-carousel :deep(.el-carousel__indicator .el-carousel__button) {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(122, 127, 220, 0.35);
}

.hero-carousel :deep(.el-carousel__indicator.is-active .el-carousel__button) {
  background: #7a7fdc;
  width: 24px;
  border-radius: 4px;
}

.carousel-slide {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #fff0f6 0%, #ffffff 55%, #fff5f8 100%);
  position: relative;
}

.carousel-img {
  max-width: 92%;
  max-height: 260px;
  object-fit: contain;
  display: block;
  border-radius: 8px;
}

.slide-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  font-size: 13px;
  color: #5c4d6a;
  text-align: center;
  background: linear-gradient(transparent, rgba(255, 240, 246, 0.95));
  font-weight: 500;
}

.features {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}

.feature-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.f-icon { font-size: 28px; }
.f-title { font-weight: 600; margin: 8px 0 4px; color: #2c2c54; }
.f-desc { font-size: 12px; color: #999; }

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h2 { font-size: 20px; color: #2c2c54; }
.more { color: #7a7fdc; text-decoration: none; font-size: 14px; }

.product-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

@media (max-width: 1200px) {
  .product-grid { grid-template-columns: repeat(4, 1fr); }
}

.product-card {
  background: #fff;
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.p-img-wrap { margin-bottom: 10px; }
.p-name { font-size: 14px; margin: 10px 0 8px; color: #333; }
.p-bottom { display: flex; justify-content: space-between; align-items: center; }
.p-price { color: #7a7fdc; font-weight: 600; font-size: 16px; }
</style>
