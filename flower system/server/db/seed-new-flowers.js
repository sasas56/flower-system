/**
 * 新增花束商品数据（来自 new flower 文件夹）
 * 运行: node db/seed-new-flowers.js
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const SRC_DIR = path.join(__dirname, '../../new flower');
const IMG_DIR = path.join(__dirname, '../../client/public/images/goods');

const NEW_FLOWERS = [
  { file: '19 枝弗洛伊德红玫瑰（小香风抱抱桶）：238 元.jpg', name: '弗洛伊德红玫瑰抱抱桶', type: '玫瑰', price: 238, stock: 28, intro: '19枝弗洛伊德红玫瑰，小香风抱抱桶设计，浓烈浪漫' },
  { file: '33 枝卡布奇诺玫瑰花束（复古奶茶色）：288 元.jpg', name: '卡布奇诺玫瑰花束', type: '玫瑰', price: 288, stock: 22, intro: '33枝卡布奇诺玫瑰，复古奶茶色调，温柔高级' },
  { file: '99 枝红玫瑰超大求婚花束：539 元.jpg', name: '红玫瑰超大求婚花束', type: '玫瑰', price: 539, stock: 8, intro: '99枝红玫瑰超大花束，求婚告白首选' },
  { file: '一举夺魁向日葵花束（3 支向日葵 + 洋甘菊）：128 元.jpg', name: '一举夺魁向日葵花束', type: '向日葵', price: 128, stock: 35, intro: '3支向日葵搭配洋甘菊，寓意一举夺魁' },
  { file: '乌梅子酱玫瑰花束（33 支灰粉玫瑰）：278 元.jpg', name: '乌梅子酱玫瑰花束', type: '玫瑰', price: 278, stock: 24, intro: '33支灰粉玫瑰，乌梅子酱色系，独特雅致' },
  { file: '多巴胺彩虹油画花束（多色玫瑰 + 康乃馨）：359 元.jpg', name: '多巴胺彩虹油画花束', type: '花束', price: 359, stock: 18, intro: '多色玫瑰与康乃馨混搭，如油画般绚烂' },
  { file: '白绣球白玫瑰纯净韩式花束：269 元.jpg', name: '白绣球白玫瑰韩式花束', type: '花束', price: 269, stock: 20, intro: '白绣球与白玫瑰，纯净韩式风格' },
  { file: '白绿洋桔梗清新小花束：139 元.jpg', name: '白绿洋桔梗小花束', type: '花束', price: 139, stock: 40, intro: '白绿洋桔梗清新小花束，简约治愈' },
  { file: '碎冰蓝玫瑰 33 枝（星辰大海）：298 元.jpg', name: '碎冰蓝玫瑰花束', type: '玫瑰', price: 298, stock: 26, intro: '33枝碎冰蓝玫瑰，星辰大海主题，梦幻清新' },
  { file: '粉荔枝玫瑰花束（淡香粉玫瑰混搭）：218 元.jpg', name: '粉荔枝玫瑰花束', type: '玫瑰', price: 218, stock: 30, intro: '淡香粉荔枝玫瑰混搭，清甜柔美' },
  { file: '紫系蝴蝶兰玫瑰混搭花束：266 元.jpg', name: '蝴蝶兰玫瑰混搭花束', type: '花束', price: 266, stock: 19, intro: '紫色蝴蝶兰与玫瑰混搭，高贵典雅' },
  { file: '红玫瑰基础花束（初心如一）168元.jpg', name: '红玫瑰基础花束', type: '玫瑰', price: 168, stock: 45, intro: '经典红玫瑰基础款，初心如一' },
  { file: '草莓熊爱莎玫瑰礼盒花束：238 元.jpg', name: '草莓熊爱莎玫瑰礼盒', type: '花束', price: 238, stock: 25, intro: '草莓熊爱莎玫瑰礼盒，可爱浪漫送礼佳品' },
  { file: '蓝粉玫瑰少女混搭花束：168 元.jpg', name: '蓝粉玫瑰少女花束', type: '玫瑰', price: 168, stock: 38, intro: '蓝粉玫瑰少女混搭，清新甜美' }
];

fs.mkdirSync(IMG_DIR, { recursive: true });

function genGoodsId(db, index) {
  const base = `G20240601${String(index).padStart(3, '0')}`;
  const exists = db.prepare('SELECT gno FROM goods WHERE gno = ?').get(base);
  return exists ? `G20240602${String(index).padStart(3, '0')}` : base;
}

// 复制图片
NEW_FLOWERS.forEach(item => {
  const src = path.join(SRC_DIR, item.file);
  const destName = `${item.name}.jpg`;
  const dest = path.join(IMG_DIR, destName);
  if (!fs.existsSync(src)) {
    console.warn('缺少源文件:', item.file);
    return;
  }
  fs.copyFileSync(src, dest);
  item.image = `/images/goods/${destName}`;
  console.log('已复制图片:', destName);
});

// 写入数据库
const dbPath = path.join(__dirname, 'flower.db');
if (!fs.existsSync(dbPath)) {
  console.log('数据库不存在，请先运行 npm run init-db');
  process.exit(1);
}

const db = new Database(dbPath);
const insert = db.prepare(`INSERT INTO goods (gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
const existsStmt = db.prepare('SELECT gno FROM goods WHERE gname = ?');

let added = 0;
NEW_FLOWERS.forEach((item, i) => {
  if (existsStmt.get(item.name)) {
    db.prepare('UPDATE goods SET gtype=?, gstock=?, gprice=?, gintro=?, gimage=?, gstatus=? WHERE gname=?')
      .run(item.type, item.stock, item.price, item.intro, item.image, '已上架', item.name);
    console.log('已更新:', item.name);
    return;
  }
  const gno = genGoodsId(db, i + 1);
  insert.run(gno, item.name, item.type, item.stock, item.price, '已上架', item.intro, item.image);
  console.log('已新增:', item.name, gno);
  added++;
});

console.log(`\n完成：新增 ${added} 个商品，共处理 ${NEW_FLOWERS.length} 个花束`);
db.close();
