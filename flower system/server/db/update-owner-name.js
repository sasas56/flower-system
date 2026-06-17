const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'flower.db');
const db = new Database(dbPath);
const result = db.prepare("UPDATE owner SET oname = '庄店长' WHERE ono = 'O001'").run();
console.log('店主姓名已更新为庄店长，影响行数:', result.changes);
db.close();
