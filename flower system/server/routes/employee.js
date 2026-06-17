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

// ========== 仪表盘 ==========
router.get('/dashboard/:eno', (req, res) => {
  const { eno } = req.params;
  const today = db.prepare(`SELECT COUNT(*) as cnt, COALESCE(SUM(totalmoney),0) as amount FROM orders WHERE eno=? AND date(ordertime)=date('now','localtime') AND status='已完成'`).get(eno);
  const refund = db.prepare(`SELECT COALESCE(SUM(totalmoney),0) as amount FROM orders WHERE eno=? AND status='已退款' AND date(ordertime)=date('now','localtime')`).get(eno);
  const onSale = db.prepare(`SELECT COUNT(*) as cnt FROM goods WHERE gstatus='已上架'`).get();
  const pending = db.prepare(`SELECT COUNT(*) as cnt FROM orders WHERE eno=? AND status IN ('待发货','待付款')`).get(eno);
  const lowStock = db.prepare(`SELECT COUNT(*) as cnt FROM goods WHERE gstock < 10 AND gstatus='已上架'`).get();
  const refundPending = db.prepare(`SELECT COUNT(*) as cnt FROM orders WHERE eno=? AND status='退款中'`).get(eno);

  res.json({
    code: 200,
    data: {
      todayOrders: today.cnt,
      todayAmount: today.amount,
      todayRefund: refund.amount,
      onSaleGoods: onSale.cnt,
      pendingOrders: pending.cnt,
      lowStock: lowStock.cnt,
      refundPending: refundPending.cnt
    }
  });
});

// ========== 商品查询（收银/库存） ==========
router.get('/goods', (req, res) => {
  const { gname, gtype, gstatus, page = 1, pageSize = 10 } = req.query;
  let sql = 'SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage FROM goods WHERE 1=1';
  const params = [];
  if (gname) { sql += ' AND gname LIKE ?'; params.push(`%${gname}%`); }
  if (gtype) { sql += ' AND gtype = ?'; params.push(gtype); }
  if (gstatus) { sql += ' AND gstatus = ?'; params.push(gstatus); }
  else if (req.query.listedOnly === 'true') { sql += " AND gstatus = '已上架'"; }

  const countSql = sql.replace('SELECT gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;
  sql += ' ORDER BY gname LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.get('/categories', (req, res) => {
  const list = db.prepare('SELECT cname FROM category ORDER BY sort_order').all();
  res.json({ code: 200, data: list.map(c => c.cname) });
});

// ========== 线下开单收银 ==========
router.post('/checkout', (req, res) => {
  const { eno, cno, items, paymethod } = req.body;
  if (!eno || !items?.length || !paymethod) {
    return res.status(400).json({ code: 400, message: '请完善收银信息' });
  }

  const checkout = db.transaction(() => {
    let total = 0;
    for (const item of items) {
      const goods = db.prepare('SELECT * FROM goods WHERE gno = ?').get(item.gno);
      if (!goods || goods.gstatus !== '已上架') throw new Error(`商品 ${item.gno} 不可售`);
      if (goods.gstock < item.quantity) throw new Error(`商品「${goods.gname}」库存不足`);
      total += goods.gprice * item.quantity;
    }

    const ono = genOrderId();
    const time = nowStr();
    const customerId = cno || 'C0000';
    db.prepare(`INSERT INTO orders (ono, cno, eno, ordertime, totalmoney, status, paymethod, paytime) VALUES (?,?,?,?,?,?,?,?)`)
      .run(ono, customerId, eno, time, total, '已完成', paymethod, time);

    for (const item of items) {
      db.prepare('INSERT INTO order_item (itemno, ono, gno, quantity) VALUES (?,?,?,?)')
        .run(genItemId(), ono, item.gno, item.quantity);
      db.prepare('UPDATE goods SET gstock = gstock - ? WHERE gno = ?').run(item.quantity, item.gno);
    }
    return { ono, total, time, paymethod };
  });

  try {
    const result = checkout();
    const detail = getOrderDetail(result.ono);
    res.json({ code: 200, message: '收银成功', data: detail });
  } catch (e) {
    res.status(400).json({ code: 400, message: e.message });
  }
});

function getOrderDetail(ono) {
  const order = db.prepare(`SELECT o.*, c.cname as customer_name, e.ename as employee_name
    FROM orders o LEFT JOIN customer c ON o.cno=c.cno LEFT JOIN employee e ON o.eno=e.eno WHERE o.ono=?`).get(ono);
  const items = db.prepare(`SELECT oi.*, g.gname, g.gprice, (oi.quantity*g.gprice) as subtotal
    FROM order_item oi JOIN goods g ON oi.gno=g.gno WHERE oi.ono=?`).all(ono);
  return { ...order, items };
}

// ========== 订单管理 ==========
router.get('/orders', (req, res) => {
  const { eno, ono, status, page = 1, pageSize = 10 } = req.query;
  let sql = `SELECT o.*, c.cname as customer_name, c.cphone FROM orders o
    LEFT JOIN customer c ON o.cno=c.cno WHERE (o.eno=? OR (o.eno IS NULL AND o.status IN ('待发货','待付款')))`;
  const params = [eno];
  if (ono) { sql += ' AND o.ono LIKE ?'; params.push(`%${ono}%`); }
  if (status) { sql += ' AND o.status = ?'; params.push(status); }

  const countSql = sql.replace(/SELECT o\.\*, c\.cname as customer_name, c\.cphone/, 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;
  sql += ' ORDER BY o.ordertime DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.get('/orders/:ono', (req, res) => {
  const order = getOrderDetail(req.params.ono);
  if (!order.ono) return res.status(404).json({ code: 404, message: '订单不存在' });
  res.json({ code: 200, data: order });
});

router.patch('/orders/:ono/status', (req, res) => {
  const { ono } = req.params;
  const { status, eno } = req.body;
  const validTransitions = {
    '待付款': ['已取消'],
    '待发货': ['已发货', '已取消'],
    '已发货': ['已完成'],
    '退款中': ['已退款', '已完成']
  };
  const order = db.prepare('SELECT * FROM orders WHERE ono = ?').get(ono);
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
  if (order.eno && order.eno !== eno) return res.status(403).json({ code: 403, message: '无权限操作此订单' });
  const allowed = validTransitions[order.status] || [];
  if (!allowed.includes(status)) {
    return res.status(400).json({ code: 400, message: `当前状态「${order.status}」不能变更为「${status}」` });
  }
  db.prepare('UPDATE orders SET status = ?, eno = COALESCE(eno, ?) WHERE ono = ?').run(status, eno, ono);
  res.json({ code: 200, message: '订单状态已更新' });
});

router.post('/orders/:ono/refund', (req, res) => {
  const { ono } = req.params;
  const { eno, reason } = req.body;
  const refund = db.transaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE ono = ?').get(ono);
    if (!order) throw new Error('订单不存在');
    if (order.eno && order.eno !== eno) throw new Error('无权限操作此订单');
    if (!['已完成', '退款中'].includes(order.status)) throw new Error('该订单状态不支持退款');

    const items = db.prepare('SELECT * FROM order_item WHERE ono = ?').all(ono);
    for (const item of items) {
      db.prepare('UPDATE goods SET gstock = gstock + ? WHERE gno = ?').run(item.quantity, item.gno);
    }
    db.prepare("UPDATE orders SET status = '已退款' WHERE ono = ?").run(ono);
    return order;
  });

  try {
    refund();
    res.json({ code: 200, message: '退款处理成功', data: { reason } });
  } catch (e) {
    res.status(400).json({ code: 400, message: e.message });
  }
});

router.post('/orders/:ono/apply-refund', (req, res) => {
  const { ono } = req.params;
  const { eno } = req.body;
  const order = db.prepare('SELECT * FROM orders WHERE ono = ?').get(ono);
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });
  if (order.status !== '已完成') return res.status(400).json({ code: 400, message: '仅已完成订单可申请退款' });
  db.prepare("UPDATE orders SET status = '退款中' WHERE ono = ?").run(ono);
  res.json({ code: 200, message: '已标记为退款中，请处理' });
});

// ========== 库存维护 ==========
router.patch('/goods/:gno/stock', (req, res) => {
  const { gno } = req.params;
  const { gstock, reason } = req.body;
  if (gstock < 0) return res.status(400).json({ code: 400, message: '库存不能为负数' });
  db.prepare('UPDATE goods SET gstock = ? WHERE gno = ?').run(gstock, gno);
  res.json({ code: 200, message: '库存已更新', data: { reason } });
});

router.patch('/goods/:gno/status', (req, res) => {
  const { gno } = req.params;
  const { gstatus } = req.body;
  db.prepare('UPDATE goods SET gstatus = ? WHERE gno = ?').run(gstatus, gno);
  res.json({ code: 200, message: gstatus === '已上架' ? '商品已上架' : '商品已下架' });
});

// ========== 顾客查询（收银选客） ==========
router.get('/customers/search', (req, res) => {
  const { keyword } = req.query;
  const list = db.prepare(`SELECT cno, cname, cphone, caddress FROM customer
    WHERE cname LIKE ? OR cphone LIKE ? OR cusername LIKE ? LIMIT 10`)
    .all(`%${keyword || ''}%`, `%${keyword || ''}%`, `%${keyword || ''}%`);
  res.json({ code: 200, data: list });
});

// ========== 个人信息 ==========
router.get('/profile/:eno', (req, res) => {
  const emp = db.prepare('SELECT eno, eusername, ename, ephone, epost, status FROM employee WHERE eno = ?').get(req.params.eno);
  if (!emp) return res.status(404).json({ code: 404, message: '员工不存在' });
  res.json({ code: 200, data: emp });
});

router.put('/profile/:eno/password', (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const emp = db.prepare('SELECT * FROM employee WHERE eno = ?').get(req.params.eno);
  if (!emp || emp.mima !== oldPassword) return res.status(400).json({ code: 400, message: '原密码错误' });
  db.prepare('UPDATE employee SET mima = ? WHERE eno = ?').run(newPassword, req.params.eno);
  res.json({ code: 200, message: '密码修改成功' });
});

module.exports = router;
