/** 商品名称与花束图片映射 */
export const GOODS_IMAGE_MAP = {
  '红玫瑰花束': '/images/goods/红玫瑰花束.jpg',
  '粉黛佳人': '/images/goods/粉黛佳人.jpg',
  '纯白百合': '/images/goods/纯白百合.jpg',
  '向阳而生': '/images/goods/向阳而生.jpg',
  '挚爱玫瑰': '/images/goods/红玫瑰花束.jpg',
  '温馨康乃馨': '/images/goods/温馨康乃馨.jpg',
  '清新绿植': '/images/goods/清新绿植.jpg',
  '浪漫花束': '/images/goods/浪漫花束.png',
  '香槟玫瑰': '/images/goods/香槟玫瑰.jpg',
  '幸福百合': '/images/goods/幸福百合.png',
  '弗洛伊德红玫瑰抱抱桶': '/images/goods/弗洛伊德红玫瑰抱抱桶.jpg',
  '卡布奇诺玫瑰花束': '/images/goods/卡布奇诺玫瑰花束.jpg',
  '红玫瑰超大求婚花束': '/images/goods/红玫瑰超大求婚花束.jpg',
  '一举夺魁向日葵花束': '/images/goods/一举夺魁向日葵花束.jpg',
  '乌梅子酱玫瑰花束': '/images/goods/乌梅子酱玫瑰花束.jpg',
  '多巴胺彩虹油画花束': '/images/goods/多巴胺彩虹油画花束.jpg',
  '白绣球白玫瑰韩式花束': '/images/goods/白绣球白玫瑰韩式花束.jpg',
  '白绿洋桔梗小花束': '/images/goods/白绿洋桔梗小花束.jpg',
  '碎冰蓝玫瑰花束': '/images/goods/碎冰蓝玫瑰花束.jpg',
  '粉荔枝玫瑰花束': '/images/goods/粉荔枝玫瑰花束.jpg',
  '蝴蝶兰玫瑰混搭花束': '/images/goods/蝴蝶兰玫瑰混搭花束.jpg',
  '红玫瑰基础花束': '/images/goods/红玫瑰基础花束.jpg',
  '草莓熊爱莎玫瑰礼盒': '/images/goods/草莓熊爱莎玫瑰礼盒.jpg',
  '蓝粉玫瑰少女花束': '/images/goods/蓝粉玫瑰少女花束.jpg'
}

export function getGoodsImageUrl(product) {
  if (!product) return GOODS_IMAGE_MAP['红玫瑰花束']
  if (product.gimage) {
    return product.gimage.startsWith('/') ? product.gimage : `/images/goods/${product.gimage}`
  }
  return GOODS_IMAGE_MAP[product.gname] || GOODS_IMAGE_MAP['红玫瑰花束']
}
