const express = require('express');
const router = express.Router();
const db = require('../db/database');

function genOrderId() {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const row = db.prepare(`SELECT ono FROM orders WHERE ono LIKE ? ORDER BY ono DESC LIMIT 1`).get(`ORD${today}%`);
  if (!row) return `ORD${today}001`;
  const num = parseInt(row.ono.slice(-3)) + 1;
  return `ORD${today}${String(num).padStart(3, '0')}`;
}

function genItemId() {
  const row = db.prepare(`SELECT itemno FROM order_item ORDER BY itemno DESC LIMIT 1`).get();
  if (!row) return 'ITEM001';
  const num = parseInt(row.itemno.replace(/\D/g, '')) + 1;
  return `ITEM${String(num).padStart(3, '0')}`;
}

function nowStr() {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' }).replace('T', ' ').slice(0, 19);
}

function getOrderDetail(ono, cno) {
  let sql = `SELECT o.*, c.cname as customer_name, c.cphone, c.caddress, e.ename as employee_name
    FROM orders o LEFT JOIN customer c ON o.cno=c.cno LEFT JOIN employee e ON o.eno=e.eno WHERE o.ono=?`;
  const params = [ono];
  if (cno) { sql += ' AND o.cno=?'; params.push(cno); }
  const order = db.prepare(sql).get(...params);
  if (!order) return null;
  const items = db.prepare(`SELECT oi.*, g.gname, g.gtype, g.gprice, g.gintro, (oi.quantity*g.gprice) as subtotal
    FROM order_item oi JOIN goods g ON oi.gno=g.gno WHERE oi.ono=?`).all(ono);
  return { ...order, items };
}

// ========== 首页推荐 ==========
router.get('/home', (req, res) => {
  const categories = db.prepare('SELECT cid, cname FROM category ORDER BY sort_order').all();
  const hotProducts = db.prepare(`SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage FROM goods
    WHERE gstatus='已上架' ORDER BY gstock DESC LIMIT 10`).all();
  const newProducts = db.prepare(`SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage FROM goods
    WHERE gstatus='已上架' ORDER BY gno DESC LIMIT 5`).all();
  res.json({ code: 200, data: { categories, hotProducts, newProducts } });
});

// ========== 商品浏览 ==========
router.get('/categories', (req, res) => {
  const list = db.prepare('SELECT cid, cname FROM category ORDER BY sort_order').all();
  res.json({ code: 200, data: list });
});

router.get('/goods', (req, res) => {
  const { gname, gtype, minPrice, maxPrice, sortBy, page = 1, pageSize = 12 } = req.query;
  let sql = `SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage FROM goods WHERE gstatus='已上架'`;
  const params = [];
  if (gname) { sql += ' AND gname LIKE ?'; params.push(`%${gname}%`); }
  if (gtype) { sql += ' AND gtype = ?'; params.push(gtype); }
  if (minPrice) { sql += ' AND gprice >= ?'; params.push(parseFloat(minPrice)); }
  if (maxPrice) { sql += ' AND gprice <= ?'; params.push(parseFloat(maxPrice)); }

  const countSql = sql.replace('SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  const sortMap = { price_asc: 'gprice ASC', price_desc: 'gprice DESC', name: 'gname ASC' };
  sql += ` ORDER BY ${sortMap[sortBy] || 'gno DESC'} LIMIT ? OFFSET ?`;
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.get('/goods/:gno', (req, res) => {
  const goods = db.prepare(`SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage FROM goods WHERE gno=? AND gstatus='已上架'`).get(req.params.gno);
  if (!goods) return res.status(404).json({ code: 404, message: '商品不存在或已下架' });
  res.json({ code: 200, data: goods });
});

// ========== 下单支付 ==========
router.post('/orders', (req, res) => {
  const { cno, items, caddress, cphone } = req.body;
  if (!cno || !items?.length) return res.status(400).json({ code: 400, message: '请选择商品' });

  const createOrder = db.transaction(() => {
    let total = 0;
    for (const item of items) {
      const goods = db.prepare('SELECT * FROM goods WHERE gno = ? AND gstatus = ?').get(item.gno, '已上架');
      if (!goods) throw new Error(`商品 ${item.gno} 不可购买`);
      if (goods.gstock < item.quantity) throw new Error(`「${goods.gname}」库存不足`);
      total += goods.gprice * item.quantity;
    }

    const ono = genOrderId();
    const time = nowStr();
    db.prepare(`INSERT INTO orders (ono, cno, eno, ordertime, totalmoney, status) VALUES (?,?,?,?,?,?)`)
      .run(ono, cno, null, time, total, '待付款');

    for (const item of items) {
      db.prepare('INSERT INTO order_item (itemno, ono, gno, quantity) VALUES (?,?,?,?)')
        .run(genItemId(), ono, item.gno, item.quantity);
    }

    if (caddress || cphone) {
      const cust = db.prepare('SELECT * FROM customer WHERE cno = ?').get(cno);
      db.prepare('UPDATE customer SET caddress=?, cphone=? WHERE cno=?')
        .run(caddress || cust.caddress, cphone || cust.cphone, cno);
    }
    return { ono, total, time };
  });

  try {
    const result = createOrder();
    res.json({ code: 200, message: '订单创建成功', data: result });
  } catch (e) {
    res.status(400).json({ code: 400, message: e.message });
  }
});

router.post('/orders/:ono/pay', (req, res) => {
  const { cno, paymethod } = req.body;
  const pay = db.transaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE ono = ? AND cno = ?').get(req.params.ono, cno);
    if (!order) throw new Error('订单不存在');
    if (order.status !== '待付款') throw new Error('订单状态不正确');

    const items = db.prepare('SELECT * FROM order_item WHERE ono = ?').all(req.params.ono);
    for (const item of items) {
      const goods = db.prepare('SELECT * FROM goods WHERE gno = ?').get(item.gno);
      if (goods.gstock < item.quantity) throw new Error(`「${goods.gname}」库存不足`);
      db.prepare('UPDATE goods SET gstock = gstock - ? WHERE gno = ?').run(item.quantity, item.gno);
    }

    const time = nowStr();
    const emp = db.prepare("SELECT eno FROM employee WHERE status='启用' LIMIT 1").get();
    db.prepare(`UPDATE orders SET status='待发货', paymethod=?, paytime=?, eno=? WHERE ono=?`)
      .run(paymethod || '在线支付', time, emp?.eno || null, req.params.ono);
    return { paytime: time };
  });

  try {
    const result = pay();
    res.json({ code: 200, message: '支付成功', data: result });
  } catch (e) {
    res.status(400).json({ code: 400, message: e.message });
  }
});

router.patch('/orders/:ono/cancel', (req, res) => {
  const { cno } = req.body;
  const order = db.prepare('SELECT * FROM orders WHERE ono = ? AND cno = ?').get(req.params.ono, cno);
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
  if (order.status !== '待付款') return res.status(400).json({ code: 400, message: '仅待付款订单可取消' });
  db.prepare("UPDATE orders SET status='已取消' WHERE ono = ?").run(req.params.ono);
  res.json({ code: 200, message: '订单已取消' });
});

router.post('/orders/:ono/refund-apply', (req, res) => {
  const { cno, reason } = req.body;
  const order = db.prepare('SELECT * FROM orders WHERE ono = ? AND cno = ?').get(req.params.ono, cno);
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
  if (!['已完成', '已发货'].includes(order.status)) {
    return res.status(400).json({ code: 400, message: '当前订单状态不可申请退款' });
  }
  db.prepare("UPDATE orders SET status='退款中' WHERE ono = ?").run(req.params.ono);
  res.json({ code: 200, message: '退款申请已提交' });
});

// ========== 我的订单 ==========
router.get('/orders', (req, res) => {
  const { cno, status, inProgress, startDate, endDate, page = 1, pageSize = 10 } = req.query;
  if (!cno) return res.status(400).json({ code: 400, message: '缺少顾客信息' });

  let sql = `SELECT o.*, (SELECT GROUP_CONCAT(g.gname) FROM order_item oi JOIN goods g ON oi.gno=g.gno WHERE oi.ono=o.ono) as product_names
    FROM orders o WHERE o.cno=?`;
  const params = [cno];
  if (inProgress === 'true') {
    sql += " AND o.status IN ('待发货','已发货')";
  } else if (status) {
    sql += ' AND o.status = ?'; params.push(status);
  }
  if (startDate) { sql += ' AND o.ordertime >= ?'; params.push(startDate + ' 00:00:00'); }
  if (endDate) { sql += ' AND o.ordertime <= ?'; params.push(endDate + ' 23:59:59'); }

  const countSql = sql.replace(/SELECT o\.\*, \(SELECT GROUP_CONCAT\(g\.gname\).*?\) as product_names/, 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;
  sql += ' ORDER BY o.ordertime DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.get('/orders/:ono', (req, res) => {
  const { cno } = req.query;
  const order = getOrderDetail(req.params.ono, cno);
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
  res.json({ code: 200, data: order });
});

// ========== 个人信息 ==========
router.get('/profile/:cno', (req, res) => {
  const cust = db.prepare('SELECT cno, cusername, cname, cphone, caddress FROM customer WHERE cno = ?').get(req.params.cno);
  if (!cust) return res.status(404).json({ code: 404, message: '顾客不存在' });
  res.json({ code: 200, data: cust });
});

router.put('/profile/:cno', (req, res) => {
  const { cname, cphone, caddress } = req.body;
  db.prepare('UPDATE customer SET cname=?, cphone=?, caddress=? WHERE cno=?')
    .run(cname, cphone, caddress, req.params.cno);
  res.json({ code: 200, message: '信息更新成功' });
});

router.put('/profile/:cno/password', (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const cust = db.prepare('SELECT * FROM customer WHERE cno = ?').get(req.params.cno);
  if (!cust || cust.mima !== oldPassword) return res.status(400).json({ code: 400, message: '原密码错误' });
  db.prepare('UPDATE customer SET mima = ? WHERE cno = ?').run(newPassword, req.params.cno);
  res.json({ code: 200, message: '密码修改成功' });
});

module.exports = router;
