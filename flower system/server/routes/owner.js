const express = require('express');
const router = express.Router();
const db = require('../db/database');

function genId(prefix, table, col) {
  const row = db.prepare(`SELECT ${col} FROM ${table} ORDER BY ${col} DESC LIMIT 1`).get();
  if (!row) return prefix + '001';
  const num = parseInt(row[col].replace(/\D/g, '')) + 1;
  return prefix + String(num).padStart(3, '0');
}

function genGoodsId() {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const row = db.prepare(`SELECT gno FROM goods WHERE gno LIKE ? ORDER BY gno DESC LIMIT 1`).get(`G${today}%`);
  if (!row) return `G${today}001`;
  const num = parseInt(row.gno.slice(-3)) + 1;
  return `G${today}${String(num).padStart(3, '0')}`;
}

// ========== 商品信息管理 ==========
router.get('/goods', (req, res) => {
  const { gname, gtype, minPrice, maxPrice, page = 1, pageSize = 10 } = req.query;
  let sql = 'SELECT * FROM goods WHERE 1=1';
  const params = [];

  if (gname) { sql += ' AND gname LIKE ?'; params.push(`%${gname}%`); }
  if (gtype) { sql += ' AND gtype = ?'; params.push(gtype); }
  if (minPrice) { sql += ' AND gprice >= ?'; params.push(parseFloat(minPrice)); }
  if (maxPrice) { sql += ' AND gprice <= ?'; params.push(parseFloat(maxPrice)); }

  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY gno DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.post('/goods', (req, res) => {
  const { gname, gtype, gstock, gprice, gstatus, gintro, gimage } = req.body;
  if (!gname || !gtype || gprice === undefined) {
    return res.status(400).json({ code: 400, message: '请填写必要商品信息' });
  }
  const gno = genGoodsId();
  db.prepare(`INSERT INTO goods (gno, gname, gtype, gstock, gprice, gstatus, gintro, gimage) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(gno, gname, gtype, gstock || 0, gprice, gstatus || '已上架', gintro || '', gimage || '');
  res.json({ code: 200, message: '新增商品成功', data: { gno } });
});

router.put('/goods/:gno', (req, res) => {
  const { gno } = req.params;
  const { gname, gtype, gstock, gprice, gstatus, gintro, gimage } = req.body;
  const existing = db.prepare('SELECT * FROM goods WHERE gno = ?').get(gno);
  if (!existing) return res.status(404).json({ code: 404, message: '商品不存在' });

  db.prepare(`UPDATE goods SET gname=?, gtype=?, gstock=?, gprice=?, gstatus=?, gintro=?, gimage=? WHERE gno=?`)
    .run(gname ?? existing.gname, gtype ?? existing.gtype, gstock ?? existing.gstock,
      gprice ?? existing.gprice, gstatus ?? existing.gstatus, gintro ?? existing.gintro,
      gimage ?? existing.gimage, gno);
  res.json({ code: 200, message: '修改商品成功' });
});

router.delete('/goods/:gno', (req, res) => {
  const { gno } = req.params;
  const used = db.prepare('SELECT COUNT(*) as cnt FROM order_item WHERE gno = ?').get(gno);
  if (used.cnt > 0) return res.status(400).json({ code: 400, message: '该商品已有订单记录，无法删除' });
  const result = db.prepare('DELETE FROM goods WHERE gno = ?').run(gno);
  if (result.changes === 0) return res.status(404).json({ code: 404, message: '商品不存在' });
  res.json({ code: 200, message: '删除商品成功' });
});

router.patch('/goods/:gno/status', (req, res) => {
  const { gno } = req.params;
  const { gstatus } = req.body;
  db.prepare('UPDATE goods SET gstatus = ? WHERE gno = ?').run(gstatus, gno);
  res.json({ code: 200, message: gstatus === '已上架' ? '商品已上架' : '商品已下架' });
});

// ========== 员工账号管理 ==========
router.get('/employees', (req, res) => {
  const { ename, eno, epost, page = 1, pageSize = 10 } = req.query;
  let sql = 'SELECT eno, eusername, ename, ephone, epost, status FROM employee WHERE 1=1';
  const params = [];

  if (ename) { sql += ' AND ename LIKE ?'; params.push(`%${ename}%`); }
  if (eno) { sql += ' AND eno LIKE ?'; params.push(`%${eno}%`); }
  if (epost) { sql += ' AND epost = ?'; params.push(epost); }

  const countSql = sql.replace('SELECT eno, eusername, ename, ephone, epost, status', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY eno LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.post('/employees', (req, res) => {
  const { eusername, ename, mima, ephone, epost } = req.body;
  if (!eusername || !ename) return res.status(400).json({ code: 400, message: '请填写必要员工信息' });
  const exists = db.prepare('SELECT eno FROM employee WHERE eusername = ?').get(eusername);
  if (exists) return res.status(400).json({ code: 400, message: '用户名已存在' });

  const eno = genId('E', 'employee', 'eno');
  db.prepare(`INSERT INTO employee (eno, eusername, ename, mima, ephone, epost) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(eno, eusername, ename, mima || '123456', ephone || '', epost || '收银员');
  res.json({ code: 200, message: '新增员工成功', data: { eno } });
});

router.put('/employees/:eno', (req, res) => {
  const { eno } = req.params;
  const { eusername, ename, ephone, epost, status } = req.body;
  const existing = db.prepare('SELECT * FROM employee WHERE eno = ?').get(eno);
  if (!existing) return res.status(404).json({ code: 404, message: '员工不存在' });

  db.prepare(`UPDATE employee SET eusername=?, ename=?, ephone=?, epost=?, status=? WHERE eno=?`)
    .run(eusername ?? existing.eusername, ename ?? existing.ename,
      ephone ?? existing.ephone, epost ?? existing.epost, status ?? existing.status, eno);
  res.json({ code: 200, message: '修改员工成功' });
});

router.delete('/employees/:eno', (req, res) => {
  const { eno } = req.params;
  const used = db.prepare('SELECT COUNT(*) as cnt FROM orders WHERE eno = ?').get(eno);
  if (used.cnt > 0) return res.status(400).json({ code: 400, message: '该员工已有订单记录，无法删除' });
  db.prepare('DELETE FROM employee WHERE eno = ?').run(eno);
  res.json({ code: 200, message: '删除员工成功' });
});

router.patch('/employees/:eno/reset-password', (req, res) => {
  const { eno } = req.params;
  db.prepare('UPDATE employee SET mima = ? WHERE eno = ?').run('123456', eno);
  res.json({ code: 200, message: '密码已重置为 123456' });
});

// ========== 商品分类管理 ==========
router.get('/categories', (req, res) => {
  const list = db.prepare('SELECT * FROM category ORDER BY sort_order, cid').all();
  res.json({ code: 200, data: list });
});

router.post('/categories', (req, res) => {
  const { cname, sort_order } = req.body;
  if (!cname) return res.status(400).json({ code: 400, message: '请填写分类名称' });
  const exists = db.prepare('SELECT cid FROM category WHERE cname = ?').get(cname);
  if (exists) return res.status(400).json({ code: 400, message: '分类名称已存在' });

  const cid = genId('CAT', 'category', 'cid');
  db.prepare('INSERT INTO category (cid, cname, sort_order) VALUES (?, ?, ?)').run(cid, cname, sort_order || 0);
  res.json({ code: 200, message: '新增分类成功', data: { cid } });
});

router.put('/categories/:cid', (req, res) => {
  const { cid } = req.params;
  const { cname, sort_order } = req.body;
  db.prepare('UPDATE category SET cname=?, sort_order=? WHERE cid=?').run(cname, sort_order, cid);
  res.json({ code: 200, message: '修改分类成功' });
});

router.delete('/categories/:cid', (req, res) => {
  const { cid } = req.params;
  const cat = db.prepare('SELECT cname FROM category WHERE cid = ?').get(cid);
  if (!cat) return res.status(404).json({ code: 404, message: '分类不存在' });
  const used = db.prepare('SELECT COUNT(*) as cnt FROM goods WHERE gtype = ?').get(cat.cname);
  if (used.cnt > 0) return res.status(400).json({ code: 400, message: '该分类下还有商品，无法删除' });
  db.prepare('DELETE FROM category WHERE cid = ?').run(cid);
  res.json({ code: 200, message: '删除分类成功' });
});

// ========== 全量订单查询 ==========
router.get('/orders', (req, res) => {
  const { ono, cname, status, startDate, endDate, page = 1, pageSize = 10 } = req.query;
  let sql = `SELECT o.*, c.cname as customer_name, c.cphone, e.ename as employee_name
    FROM orders o LEFT JOIN customer c ON o.cno = c.cno LEFT JOIN employee e ON o.eno = e.eno WHERE 1=1`;
  const params = [];

  if (ono) { sql += ' AND o.ono LIKE ?'; params.push(`%${ono}%`); }
  if (cname) { sql += ' AND c.cname LIKE ?'; params.push(`%${cname}%`); }
  if (status) { sql += ' AND o.status = ?'; params.push(status); }
  if (startDate) { sql += ' AND o.ordertime >= ?'; params.push(startDate + ' 00:00:00'); }
  if (endDate) { sql += ' AND o.ordertime <= ?'; params.push(endDate + ' 23:59:59'); }

  const countSql = sql.replace(/SELECT o\.\*, c\.cname as customer_name, c\.cphone, e\.ename as employee_name/, 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY o.ordertime DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

  const list = db.prepare(sql).all(...params);
  res.json({ code: 200, data: { list, total, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

router.get('/orders/:ono', (req, res) => {
  const { ono } = req.params;
  const order = db.prepare(`SELECT o.*, c.cname as customer_name, c.cphone, c.caddress, e.ename as employee_name
    FROM orders o LEFT JOIN customer c ON o.cno = c.cno LEFT JOIN employee e ON o.eno = e.eno WHERE o.ono = ?`).get(ono);
  if (!order) return res.status(404).json({ code: 404, message: '订单不存在' });

  const items = db.prepare(`SELECT oi.*, g.gname, g.gtype, g.gprice, (oi.quantity * g.gprice) as subtotal
    FROM order_item oi JOIN goods g ON oi.gno = g.gno WHERE oi.ono = ?`).all(ono);
  res.json({ code: 200, data: { ...order, items } });
});

// ========== 销售记录查询 ==========
router.get('/sales-records', (req, res) => {
  const { ono, ename, startDate, endDate, page = 1, pageSize = 10 } = req.query;
  let sql = `SELECT o.ono, o.ordertime, o.totalmoney, o.status, o.paymethod, o.paytime,
    c.cname as customer_name, e.ename as employee_name
    FROM orders o LEFT JOIN customer c ON o.cno = c.cno LEFT JOIN employee e ON o.eno = e.eno
    WHERE o.status = '已完成'`;
  const params = [];

  if (ono) { sql += ' AND o.ono LIKE ?'; params.push(`%${ono}%`); }
  if (ename) { sql += ' AND e.ename LIKE ?'; params.push(`%${ename}%`); }
  if (startDate) { sql += ' AND o.paytime >= ?'; params.push(startDate + ' 00:00:00'); }
  if (endDate) { sql += ' AND o.paytime <= ?'; params.push(endDate + ' 23:59:59'); }

  const countSql = sql.replace(/SELECT o\.ono, o\.ordertime, o\.totalmoney, o\.status, o\.paymethod, o\.paytime,\s*c\.cname as customer_name, e\.ename as employee_name/, 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY o.paytime DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

  const list = db.prepare(sql).all(...params);
  const summarySql = sql.replace(/SELECT o\.ono, o\.ordertime, o\.totalmoney, o\.status, o\.paymethod, o\.paytime,\s*c\.cname as customer_name, e\.ename as employee_name/, 'SELECT COUNT(*) as count, COALESCE(SUM(o.totalmoney), 0) as totalAmount').replace(/ ORDER BY.*/, '');
  const summary = db.prepare(summarySql).get(...params.slice(0, -2));
  res.json({ code: 200, data: { list, total, summary, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

// ========== 库存状态查询 ==========
router.get('/inventory', (req, res) => {
  const { gname, gtype, gstatus, sortBy = 'gstock', page = 1, pageSize = 10 } = req.query;
  let sql = 'SELECT gno, gname, gtype, gstock, gprice, gstatus FROM goods WHERE 1=1';
  const params = [];

  if (gname) { sql += ' AND gname LIKE ?'; params.push(`%${gname}%`); }
  if (gtype) { sql += ' AND gtype = ?'; params.push(gtype); }
  if (gstatus) { sql += ' AND gstatus = ?'; params.push(gstatus); }

  const countSql = sql.replace('SELECT gno, gname, gtype, gstock, gprice, gstatus', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  const validSort = ['gstock', 'gprice', 'gname'].includes(sortBy) ? sortBy : 'gstock';
  sql += ` ORDER BY ${validSort} ASC LIMIT ? OFFSET ?`;
  params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));

  const list = db.prepare(sql).all(...params);
  const lowStock = db.prepare("SELECT COUNT(*) as cnt FROM goods WHERE gstock < 10 AND gstatus = '已上架'").get();
  res.json({ code: 200, data: { list, total, lowStockCount: lowStock.cnt, page: parseInt(page), pageSize: parseInt(pageSize) } });
});

// ========== 商品销量统计 ==========
router.get('/stats/sales', (req, res) => {
  const { period = 'month', startDate, endDate } = req.query;
  let dateFilter = '';
  const params = [];

  if (startDate && endDate) {
    dateFilter = ' AND o.ordertime >= ? AND o.ordertime <= ?';
    params.push(startDate + ' 00:00:00', endDate + ' 23:59:59');
  } else if (period === 'day') {
    dateFilter = " AND date(o.ordertime) = date('now', 'localtime')";
  } else if (period === 'month') {
    dateFilter = " AND strftime('%Y-%m', o.ordertime) = strftime('%Y-%m', 'now', 'localtime')";
  }

  let sql = `SELECT g.gno, g.gname, g.gtype,
    COALESCE(SUM(CASE WHEN o.status = '已完成' THEN oi.quantity ELSE 0 END), 0) as total_sales_num,
    COALESCE(SUM(CASE WHEN o.status = '已完成' THEN oi.quantity * g.gprice ELSE 0 END), 0) as total_sales_money
    FROM goods g
    LEFT JOIN order_item oi ON g.gno = oi.gno
    LEFT JOIN orders o ON oi.ono = o.ono`;
  if (dateFilter) {
    sql += ' WHERE 1=1' + dateFilter;
  }
  sql += ` GROUP BY g.gno, g.gname, g.gtype ORDER BY total_sales_num DESC`;

  const list = db.prepare(sql).all(...params);
  const totalSales = list.reduce((s, i) => s + i.total_sales_money, 0);
  const totalNum = list.reduce((s, i) => s + i.total_sales_num, 0);
  res.json({ code: 200, data: { list, totalSales, totalNum, period } });
});

// ========== 营收金额统计 ==========
router.get('/stats/revenue', (req, res) => {
  const { period = 'month' } = req.query;
  let dateFilter = '';
  if (period === 'day') {
    dateFilter = " AND date(o.ordertime) = date('now', 'localtime')";
  } else if (period === 'week') {
    dateFilter = " AND o.ordertime >= date('now', '-7 days', 'localtime')";
  } else if (period === 'month') {
    dateFilter = " AND strftime('%Y-%m', o.ordertime) = strftime('%Y-%m', 'now', 'localtime')";
  }

  const byCategory = db.prepare(`SELECT g.gtype as category,
    COALESCE(SUM(oi.quantity), 0) as sales_num,
    COALESCE(SUM(oi.quantity * g.gprice), 0) as sales_money
    FROM order_item oi
    JOIN goods g ON oi.gno = g.gno
    JOIN orders o ON oi.ono = o.ono
    WHERE o.status = '已完成' ${dateFilter}
    GROUP BY g.gtype ORDER BY sales_money DESC`).all();

  const trend = db.prepare(`SELECT date(o.ordertime) as date,
    COUNT(DISTINCT o.ono) as order_count,
    SUM(o.totalmoney) as revenue
    FROM orders o WHERE o.status = '已完成' ${dateFilter}
    GROUP BY date(o.ordertime) ORDER BY date`).all();

  const totalRevenue = byCategory.reduce((s, i) => s + i.sales_money, 0);
  res.json({ code: 200, data: { byCategory, trend, totalRevenue, period } });
});

// ========== 店主个人信息 ==========
router.get('/profile/:ono', (req, res) => {
  const owner = db.prepare('SELECT ono, oname FROM owner WHERE ono = ?').get(req.params.ono);
  if (!owner) return res.status(404).json({ code: 404, message: '用户不存在' });
  res.json({ code: 200, data: owner });
});

router.put('/profile/:ono/password', (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const owner = db.prepare('SELECT * FROM owner WHERE ono = ?').get(req.params.ono);
  if (!owner || owner.mima !== oldPassword) {
    return res.status(400).json({ code: 400, message: '原密码错误' });
  }
  db.prepare('UPDATE owner SET mima = ? WHERE ono = ?').run(newPassword, req.params.ono);
  res.json({ code: 200, message: '密码修改成功' });
});

// ========== 仪表盘数据 ==========
router.get('/dashboard', (req, res) => {
  const todayOrders = db.prepare("SELECT COUNT(*) as cnt, COALESCE(SUM(totalmoney),0) as amount FROM orders WHERE date(ordertime) = date('now','localtime')").get();
  const totalGoods = db.prepare("SELECT COUNT(*) as cnt FROM goods WHERE gstatus='已上架'").get();
  const totalOrders = db.prepare('SELECT COUNT(*) as cnt FROM orders').get();
  const lowStock = db.prepare("SELECT COUNT(*) as cnt FROM goods WHERE gstock < 10 AND gstatus='已上架'").get();
  const monthRevenue = db.prepare("SELECT COALESCE(SUM(totalmoney),0) as amount FROM orders WHERE status='已完成' AND strftime('%Y-%m', ordertime) = strftime('%Y-%m','now','localtime')").get();

  res.json({
    code: 200,
    data: {
      todayOrders: todayOrders.cnt,
      todayAmount: todayOrders.amount,
      totalGoods: totalGoods.cnt,
      totalOrders: totalOrders.cnt,
      lowStock: lowStock.cnt,
      monthRevenue: monthRevenue.amount
    }
  });
});

module.exports = router;
