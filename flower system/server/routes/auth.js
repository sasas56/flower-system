const express = require('express');
const router = express.Router();
const db = require('../db/database');

router.post('/login', (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ code: 400, message: '请填写完整登录信息' });
  }

  let user = null;
  if (role === 'owner') {
    user = db.prepare('SELECT ono as id, oname as name, mima FROM owner WHERE oname = ? OR ono = ?').get(username, username);
  } else if (role === 'employee') {
    user = db.prepare('SELECT eno as id, eusername as username, ename as name, epost as post, mima, status FROM employee WHERE eusername = ? OR eno = ?').get(username, username);
    if (user && user.status === '禁用') {
      return res.status(403).json({ code: 403, message: '账号已被禁用，请联系店主' });
    }
  } else if (role === 'customer') {
    user = db.prepare('SELECT cno as id, cusername as username, cname as name, mima FROM customer WHERE cusername = ? OR cno = ?').get(username, username);
  }

  if (!user || user.mima !== password) {
    return res.status(401).json({ code: 401, message: '用户名或密码错误' });
  }

  const { mima, status, ...userInfo } = user;
  res.json({
    code: 200,
    message: '登录成功',
    data: { ...userInfo, role, token: `${role}_${user.id}_${Date.now()}` }
  });
});

module.exports = router;
