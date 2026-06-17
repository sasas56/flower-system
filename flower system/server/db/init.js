const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'flower.db');
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE owner (
    ono TEXT PRIMARY KEY,
    oname TEXT NOT NULL,
    mima TEXT NOT NULL
  );

  CREATE TABLE category (
    cid TEXT PRIMARY KEY,
    cname TEXT NOT NULL UNIQUE,
    sort_order INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now','localtime'))
  );

  CREATE TABLE employee (
    eno TEXT PRIMARY KEY,
    eusername TEXT NOT NULL UNIQUE,
    ename TEXT NOT NULL,
    mima TEXT NOT NULL,
    ephone TEXT,
    epost TEXT,
    status TEXT DEFAULT '启用'
  );

  CREATE TABLE customer (
    cno TEXT PRIMARY KEY,
    cusername TEXT NOT NULL UNIQUE,
    cname TEXT,
    mima TEXT NOT NULL,
    cphone TEXT,
    caddress TEXT
  );

  CREATE TABLE goods (
    gno TEXT PRIMARY KEY,
    gname TEXT NOT NULL,
    gtype TEXT NOT NULL,
    gstock INTEGER NOT NULL DEFAULT 0 CHECK(gstock >= 0),
    gprice REAL NOT NULL CHECK(gprice >= 0),
    gstatus TEXT NOT NULL DEFAULT '已上架' CHECK(gstatus IN ('已上架','已下架')),
    gintro TEXT,
    gimage TEXT
  );

  CREATE TABLE orders (
    ono TEXT PRIMARY KEY,
    cno TEXT,
    eno TEXT,
    ordertime TEXT NOT NULL,
    totalmoney REAL NOT NULL CHECK(totalmoney >= 0),
    status TEXT NOT NULL DEFAULT '待付款',
    paymethod TEXT,
    paytime TEXT,
    FOREIGN KEY (cno) REFERENCES customer(cno),
    FOREIGN KEY (eno) REFERENCES employee(eno)
  );

  CREATE TABLE order_item (
    itemno TEXT PRIMARY KEY,
    ono TEXT NOT NULL,
    gno TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    FOREIGN KEY (ono) REFERENCES orders(ono) ON DELETE CASCADE,
    FOREIGN KEY (gno) REFERENCES goods(gno),
    UNIQUE(ono, gno)
  );

  CREATE INDEX idx_goods_gname ON goods(gname);
  CREATE INDEX idx_goods_gtype ON goods(gtype);
  CREATE INDEX idx_goods_gstatus ON goods(gstatus);
  CREATE INDEX idx_orders_cno ON orders(cno);
  CREATE INDEX idx_orders_ordertime ON orders(ordertime);
  CREATE INDEX idx_orders_status ON orders(status);
  CREATE INDEX idx_order_item_ono ON order_item(ono);
  CREATE INDEX idx_order_item_gno ON order_item(gno);
`);

// 店主
db.prepare(`INSERT INTO owner (ono, oname, mima) VALUES (?, ?, ?)`).run('O001', '庄店长', '123456');

// 分类
const categories = [
  ['CAT001', '玫瑰', 1],
  ['CAT002', '百合', 2],
  ['CAT003', '向日葵', 3],
  ['CAT004', '花束', 4],
  ['CAT005', '绿植', 5],
  ['CAT006', '康乃馨', 6]
];
const insertCat = db.prepare(`INSERT INTO category (cid, cname, sort_order) VALUES (?, ?, ?)`);
categories.forEach(c => insertCat.run(...c));

// 员工
const employees = [
  ['E1001', 'lihua', '李花花', '123456', '13800138001', '收银员', '启用'],
  ['E1002', 'lixiaohua', '李小花', '123456', '13800138002', '收银员', '启用'],
  ['E1003', 'wangku', '王库管', '123456', '13800138003', '库管员', '启用']
];
const insertEmp = db.prepare(`INSERT INTO employee (eno, eusername, ename, mima, ephone, epost, status) VALUES (?, ?, ?, ?, ?, ?, ?)`);
employees.forEach(e => insertEmp.run(...e));

// 顾客
const customers = [
  ['C0000', 'walkin', '散客', '000000', '', '门店现场'],
  ['C1001', 'xiaohua', '小花花', '123456', '13900139001', '北京市朝阳区花语路88号'],
  ['C1002', 'xiaomei', '小美', '123456', '13900139002', '上海市浦东新区花艺街66号'],
  ['C1003', 'guest01', '王先生', '123456', '13900139003', '广州市天河区鲜花大道12号']
];
const insertCust = db.prepare(`INSERT INTO customer (cno, cusername, cname, mima, cphone, caddress) VALUES (?, ?, ?, ?, ?, ?)`);
customers.forEach(c => insertCust.run(...c));

// 商品
const goodsList = [
  ['G20240501001', '红玫瑰花束', '玫瑰', 58, 198.00, '已上架', '精选11朵红玫瑰，象征一心一意的爱', '/images/goods/红玫瑰花束.jpg'],
  ['G20240501002', '粉黛佳人', '玫瑰', 36, 168.00, '已上架', '粉色玫瑰搭配满天星，浪漫温馨', '/images/goods/粉黛佳人.jpg'],
  ['G20240501003', '纯白百合', '百合', 42, 158.00, '已上架', '5支白色百合，纯洁高雅', '/images/goods/纯白百合.jpg'],
  ['G20240501004', '向阳而生', '向日葵', 25, 128.00, '已上架', '3支向日葵花束，阳光活力', '/images/goods/向阳而生.jpg'],
  ['G20240501005', '挚爱玫瑰', '玫瑰', 0, 288.00, '已下架', '99朵红玫瑰，永恒之爱', '/images/goods/红玫瑰花束.jpg'],
  ['G20240501006', '温馨康乃馨', '康乃馨', 65, 138.00, '已上架', '19朵粉色康乃馨，感恩母亲', '/images/goods/温馨康乃馨.jpg'],
  ['G20240501007', '清新绿植', '绿植', 30, 88.00, '已上架', '小型桌面绿植，净化空气', '/images/goods/清新绿植.jpg'],
  ['G20240501008', '浪漫花束', '花束', 20, 258.00, '已上架', '混搭花束，适合各种场合', '/images/goods/浪漫花束.png'],
  ['G20240501009', '香槟玫瑰', '玫瑰', 45, 218.00, '已上架', '19朵香槟色玫瑰，优雅高贵', '/images/goods/香槟玫瑰.jpg'],
  ['G20240501010', '幸福百合', '百合', 18, 178.00, '已上架', '8支粉色百合，幸福美满', '/images/goods/幸福百合.png'],
  ['G20240601001', '弗洛伊德红玫瑰抱抱桶', '玫瑰', 28, 238.00, '已上架', '19枝弗洛伊德红玫瑰，小香风抱抱桶设计，浓烈浪漫', '/images/goods/弗洛伊德红玫瑰抱抱桶.jpg'],
  ['G20240601002', '卡布奇诺玫瑰花束', '玫瑰', 22, 288.00, '已上架', '33枝卡布奇诺玫瑰，复古奶茶色调，温柔高级', '/images/goods/卡布奇诺玫瑰花束.jpg'],
  ['G20240601003', '红玫瑰超大求婚花束', '玫瑰', 8, 539.00, '已上架', '99枝红玫瑰超大花束，求婚告白首选', '/images/goods/红玫瑰超大求婚花束.jpg'],
  ['G20240601004', '一举夺魁向日葵花束', '向日葵', 35, 128.00, '已上架', '3支向日葵搭配洋甘菊，寓意一举夺魁', '/images/goods/一举夺魁向日葵花束.jpg'],
  ['G20240601005', '乌梅子酱玫瑰花束', '玫瑰', 24, 278.00, '已上架', '33支灰粉玫瑰，乌梅子酱色系，独特雅致', '/images/goods/乌梅子酱玫瑰花束.jpg'],
  ['G20240601006', '多巴胺彩虹油画花束', '花束', 18, 359.00, '已上架', '多色玫瑰与康乃馨混搭，如油画般绚烂', '/images/goods/多巴胺彩虹油画花束.jpg'],
  ['G20240601007', '白绣球白玫瑰韩式花束', '花束', 20, 269.00, '已上架', '白绣球与白玫瑰，纯净韩式风格', '/images/goods/白绣球白玫瑰韩式花束.jpg'],
  ['G20240601008', '白绿洋桔梗小花束', '花束', 40, 139.00, '已上架', '白绿洋桔梗清新小花束，简约治愈', '/images/goods/白绿洋桔梗小花束.jpg'],
  ['G20240601009', '碎冰蓝玫瑰花束', '玫瑰', 26, 298.00, '已上架', '33枝碎冰蓝玫瑰，星辰大海主题，梦幻清新', '/images/goods/碎冰蓝玫瑰花束.jpg'],
  ['G20240601010', '粉荔枝玫瑰花束', '玫瑰', 30, 218.00, '已上架', '淡香粉荔枝玫瑰混搭，清甜柔美', '/images/goods/粉荔枝玫瑰花束.jpg'],
  ['G20240601011', '蝴蝶兰玫瑰混搭花束', '花束', 19, 266.00, '已上架', '紫色蝴蝶兰与玫瑰混搭，高贵典雅', '/images/goods/蝴蝶兰玫瑰混搭花束.jpg'],
  ['G20240601012', '红玫瑰基础花束', '玫瑰', 45, 168.00, '已上架', '经典红玫瑰基础款，初心如一', '/images/goods/红玫瑰基础花束.jpg'],
  ['G20240601013', '草莓熊爱莎玫瑰礼盒', '花束', 25, 238.00, '已上架', '草莓熊爱莎玫瑰礼盒，可爱浪漫送礼佳品', '/images/goods/草莓熊爱莎玫瑰礼盒.jpg'],
  ['G20240601014', '蓝粉玫瑰少女花束', '玫瑰', 38, 168.00, '已上架', '蓝粉玫瑰少女混搭，清新甜美', '/images/goods/蓝粉玫瑰少女花束.jpg']
];
const insertGoods = db.prepare(`INSERT INTO goods (gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
goodsList.forEach(g => insertGoods.run(...g));

// 订单
const ordersList = [
  ['ORD20240501001', 'C1001', 'E1002', '2024-05-01 10:30:00', 396.00, '已完成', '扫码支付', '2024-05-01 10:32:00'],
  ['ORD20240501002', 'C1002', 'E1001', '2024-05-01 14:20:00', 158.00, '已完成', '现金支付', '2024-05-01 14:20:00'],
  ['ORD20240501003', 'C1001', 'E1002', '2024-05-02 09:15:00', 386.00, '已完成', '扫码支付', '2024-05-02 09:16:00'],
  ['ORD20240501004', 'C1003', 'E1001', '2024-05-02 16:45:00', 128.00, '待付款', null, null],
  ['ORD20240501005', 'C1002', 'E1002', '2024-05-03 11:00:00', 516.00, '已完成', '扫码支付', '2024-05-03 11:02:00'],
  ['ORD20240501006', 'C1001', 'E1001', '2024-05-03 15:30:00', 276.00, '已取消', null, null],
  ['ORD20240501007', 'C1003', 'E1002', '2024-05-04 10:00:00', 662.00, '已完成', '现金支付', '2024-05-04 10:01:00'],
  ['ORD20240501008', 'C1002', 'E1001', '2024-05-04 14:30:00', 198.00, '已完成', '扫码支付', '2024-05-04 14:31:00'],
  ['ORD20240501009', 'C1001', 'E1002', '2024-05-05 09:00:00', 356.00, '待发货', '在线支付', '2024-05-05 09:01:00'],
  ['ORD20240501010', 'C1002', 'E1001', '2024-05-05 11:30:00', 218.00, '已发货', '在线支付', '2024-05-05 11:31:00'],
  ['ORD20240501011', 'C1001', 'E1002', '2024-05-05 14:00:00', 138.00, '退款中', '在线支付', '2024-05-05 14:01:00']
];
const insertOrder = db.prepare(`INSERT INTO orders (ono, cno, eno, ordertime, totalmoney, status, paymethod, paytime) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
ordersList.forEach(o => insertOrder.run(...o));

// 订单明细
const orderItems = [
  ['ITEM001', 'ORD20240501001', 'G20240501001', 2],
  ['ITEM002', 'ORD20240501002', 'G20240501003', 1],
  ['ITEM003', 'ORD20240501003', 'G20240501002', 1],
  ['ITEM004', 'ORD20240501003', 'G20240501004', 1],
  ['ITEM005', 'ORD20240501003', 'G20240501006', 1],
  ['ITEM006', 'ORD20240501005', 'G20240501001', 1],
  ['ITEM007', 'ORD20240501005', 'G20240501008', 1],
  ['ITEM008', 'ORD20240501005', 'G20240501009', 1],
  ['ITEM009', 'ORD20240501006', 'G20240501006', 2],
  ['ITEM010', 'ORD20240501007', 'G20240501001', 2],
  ['ITEM011', 'ORD20240501007', 'G20240501008', 1],
  ['ITEM012', 'ORD20240501007', 'G20240501009', 1],
  ['ITEM013', 'ORD20240501008', 'G20240501001', 1],
  ['ITEM014', 'ORD20240501009', 'G20240501002', 1],
  ['ITEM015', 'ORD20240501009', 'G20240501003', 1],
  ['ITEM016', 'ORD20240501010', 'G20240501009', 1],
  ['ITEM017', 'ORD20240501011', 'G20240501006', 1]
];
const insertItem = db.prepare(`INSERT INTO order_item (itemno, ono, gno, quantity) VALUES (?, ?, ?, ?)`);
orderItems.forEach(i => insertItem.run(...i));

console.log('数据库初始化完成:', dbPath);
db.close();
