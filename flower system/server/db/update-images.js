const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'flower.db');
const db = new Database(dbPath);

const imageMap = {
  '红玫瑰花束': '/images/goods/红玫瑰花束.jpg',
  '粉黛佳人': '/images/goods/粉黛佳人.jpg',
  '纯白百合': '/images/goods/纯白百合.jpg',
  '向阳而生': '/images/goods/向阳而生.jpg',
  '挚爱玫瑰': '/images/goods/红玫瑰花束.jpg',
  '温馨康乃馨': '/images/goods/温馨康乃馨.jpg',
  '清新绿植': '/images/goods/清新绿植.jpg',
  '浪漫花束': '/images/goods/浪漫花束.png',
  '香槟玫瑰': '/images/goods/香槟玫瑰.jpg',
  '幸福百合': '/images/goods/幸福百合.png'
};

const stmt = db.prepare('UPDATE goods SET gimage = ? WHERE gname = ?');
for (const [name, img] of Object.entries(imageMap)) {
  stmt.run(img, name);
}

console.log('商品图片路径已更新');
db.close();
