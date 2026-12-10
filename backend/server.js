// backend/server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// ============================================================
// BẢO MẬT MẬT KHẨU – mã hoá một chiều bằng scrypt (crypto có sẵn của Node)
// Định dạng lưu: scrypt$<salt base64>$<hash base64>
// ============================================================
const HASH_PREFIX = 'scrypt$';

function isHashedPassword(value) {
  return typeof value === 'string' && value.startsWith(HASH_PREFIX) && value.split('$').length === 3;
}

function hashPassword(plain) {
  if (plain === undefined || plain === null || String(plain) === '') return plain;
  if (isHashedPassword(plain)) return plain; // đã mã hoá rồi → không mã hoá lại
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(plain), salt, 32);
  return `${HASH_PREFIX}${salt.toString('base64')}$${hash.toString('base64')}`;
}

function verifyPassword(plain, stored) {
  if (!stored || plain === undefined || plain === null) return false;
  if (!isHashedPassword(stored)) {
    // Dữ liệu cũ còn lưu dạng thường
    return String(plain) === String(stored);
  }
  const [, saltB64, hashB64] = stored.split('$');
  const expected = Buffer.from(hashB64, 'base64');
  const actual = crypto.scryptSync(String(plain), Buffer.from(saltB64, 'base64'), expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// 1. Cấu hình thông tin tài khoản MySQL (Pool tự động kết nối lại khi idle)
const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'luyenviet_chinhta_vn_1thang10',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
});

// 2. Kiểm tra kết nối Database
db.getConnection((err, conn) => {
  if (err) {
    console.error('Lỗi kết nối MySQL:', err.message);
    return;
  }
  console.log('Đã kết nối MySQL thành công!');
  conn.release();
  migratePlainPasswords();
});

// Tự động mã hoá các mật khẩu cũ đang lưu dạng thường trong bảng nguoi_dung
function migratePlainPasswords() {
  // Đảm bảo cột đủ dài để chứa chuỗi hash
  db.query(
    `SELECT CHARACTER_MAXIMUM_LENGTH AS len FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'nguoi_dung' AND COLUMN_NAME = 'mat_khau'`,
    (errLen, lenRows) => {
      if (errLen) return console.error('Lỗi kiểm tra cột mật khẩu:', errLen.message);
      const len = lenRows?.[0]?.len;
      const doMigrate = () => {
        db.query(
          `SELECT id_nguoi_dung, mat_khau FROM nguoi_dung WHERE mat_khau IS NOT NULL AND mat_khau <> '' AND mat_khau NOT LIKE 'scrypt$%'`,
          (err, rows) => {
            if (err) return console.error('Lỗi đọc mật khẩu cũ:', err.message);
            rows.forEach((r) => {
              db.query('UPDATE nguoi_dung SET mat_khau = ? WHERE id_nguoi_dung = ?', [hashPassword(r.mat_khau), r.id_nguoi_dung]);
            });
            if (rows.length) console.log(`Đã mã hoá ${rows.length} mật khẩu cũ.`);
          }
        );
      };
      if (len && len < 255) {
        db.query('ALTER TABLE nguoi_dung MODIFY mat_khau VARCHAR(255)', (errAlter) => {
          if (errAlter) return console.error('Không thể mở rộng cột mat_khau:', errAlter.message);
          doMigrate();
        });
      } else {
        doMigrate();
      }
    }
  );
}

// 3. API kiểm tra server hoạt động
app.get('/api/status', (req, res) => {
  res.json({ message: 'Backend đang hoạt động tốt!' });
});

// 4. API đăng nhập
app.post('/api/login', (req, res) => {
  const ten_dangnhap = req.body.ten_dangnhap || req.body.username;
  const mat_khau = req.body.mat_khau || req.body.password;

  const sql = 'SELECT * FROM nguoi_dung WHERE ten_dangnhap = ?';

  db.query(sql, [ten_dangnhap], (err, rows) => {
    if (err) {
      console.error('Lỗi SQL chi tiết:', err);
      return res.status(500).json({ message: 'Lỗi truy vấn server' });
    }

    const results = rows.filter((u) => verifyPassword(mat_khau, u.mat_khau));

    if (results.length > 0) {
      // Nâng cấp mật khẩu cũ (dạng thường) sang dạng mã hoá
      if (!isHashedPassword(results[0].mat_khau)) {
        db.query('UPDATE nguoi_dung SET mat_khau = ? WHERE id_nguoi_dung = ?', [hashPassword(mat_khau), results[0].id_nguoi_dung]);
      }
      if (results[0].trang_thai === 0) {
        return res.status(403).json({ message: 'Tài khoản này hiện đang bị khóa!' });
      }
      return res.status(200).json({
        message: 'Đăng nhập thành công!',
        user: {
          id: results[0].id_nguoi_dung || results[0].id,
          ten_dangnhap: results[0].ten_dangnhap,
          ho_ten: results[0].ho_ten,
        },
      });
    } else {
      return res.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu' });
    }
  });
});

// ============================================================
// API QUẢN LÝ NGƯỜI DÙNG (CRUD /api/users)
// ============================================================

// Lấy danh sách người dùng kèm mã vai trò
app.get('/api/users', (req, res) => {
  const sql = `
    SELECT 
      nd.id_nguoi_dung, 
      nd.ten_dangnhap, 
      nd.mat_khau,
      nd.ho_ten, 
      nd.email, 
      nd.ngay_tao, 
      nd.ngay_cap_nhat, 
      nd.trang_thai,
      vt.ma AS ma_vaitro
    FROM nguoi_dung nd
    LEFT JOIN nguoi_dung_vai_tro ndvt ON nd.id_nguoi_dung = ndvt.nguoi_dung_id
    LEFT JOIN vai_tro vt ON vt.id = ndvt.vai_tro_id
    ORDER BY nd.id_nguoi_dung DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Thêm người dùng mới
app.post('/api/users', (req, res) => {
  const {
    id_nguoi_dung,
    ten_dangnhap,
    email,
    mat_khau,
    ho_ten,
    ma_vaitro,
    trang_thai = 1,
    ngay_tao,
    ngay_cap_nhat,
  } = req.body;

  const now = new Date();
  const createdDate = ngay_tao || now;
  const updatedDate = ngay_cap_nhat || now;

  const sqlInsertUser = id_nguoi_dung
    ? `INSERT INTO nguoi_dung (id_nguoi_dung, ten_dangnhap, email, mat_khau, ho_ten, trang_thai, ngay_tao, ngay_cap_nhat) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    : `INSERT INTO nguoi_dung (ten_dangnhap, email, mat_khau, ho_ten, trang_thai, ngay_tao, ngay_cap_nhat) VALUES (?, ?, ?, ?, ?, ?, ?)`;

  const userParams = id_nguoi_dung
    ? [id_nguoi_dung, ten_dangnhap, email, hashPassword(mat_khau), ho_ten, trang_thai, createdDate, updatedDate]
    : [ten_dangnhap, email, hashPassword(mat_khau), ho_ten, trang_thai, createdDate, updatedDate];

  db.query(sqlInsertUser, userParams, (err, userResult) => {
    if (err) {
      console.error('Lỗi thêm người dùng:', err);
      return res.status(500).json({ error: err.message });
    }

    const newUserId = id_nguoi_dung || userResult.insertId;

    if (ma_vaitro) {
      db.query('SELECT id FROM vai_tro WHERE ma = ? LIMIT 1', [ma_vaitro], (errRole, roleRows) => {
        if (!errRole && roleRows.length > 0) {
          const roleId = roleRows[0].id;
          db.query(
            'INSERT INTO nguoi_dung_vai_tro (nguoi_dung_id, vai_tro_id) VALUES (?, ?)',
            [newUserId, roleId],
            (errLink) => {
              if (errLink) console.error('Lỗi gán vai trò:', errLink);
              return res.status(201).json({ message: 'Thêm người dùng thành công!', id_nguoi_dung: newUserId });
            }
          );
        } else {
          return res.status(201).json({ message: 'Thêm người dùng thành công!', id_nguoi_dung: newUserId });
        }
      });
    } else {
      return res.status(201).json({ message: 'Thêm người dùng thành công!', id_nguoi_dung: newUserId });
    }
  });
});

// Cập nhật người dùng theo ID (Khắc phục lỗi 404 PUT)
app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const {
    ten_dangnhap,
    email,
    mat_khau,
    ho_ten,
    ma_vaitro,
    trang_thai,
    ngay_cap_nhat,
  } = req.body;

  const updatedDate = ngay_cap_nhat || new Date();

  let sqlUpdateUser = `
    UPDATE nguoi_dung 
    SET ten_dangnhap = ?, email = ?, ho_ten = ?, trang_thai = ?, ngay_cap_nhat = ?
  `;
  const updateParams = [ten_dangnhap, email, ho_ten, trang_thai, updatedDate];

  if (mat_khau) {
    sqlUpdateUser = `
      UPDATE nguoi_dung 
      SET ten_dangnhap = ?, email = ?, mat_khau = ?, ho_ten = ?, trang_thai = ?, ngay_cap_nhat = ?
    `;
    updateParams.splice(2, 0, hashPassword(mat_khau));
  }

  sqlUpdateUser += ` WHERE id_nguoi_dung = ?`;
  updateParams.push(id);

  db.query(sqlUpdateUser, updateParams, (err, userResult) => {
    if (err) {
      console.error('Lỗi cập nhật người dùng:', err);
      return res.status(500).json({ error: err.message });
    }

    if (userResult.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng cần cập nhật' });
    }

    if (ma_vaitro) {
      db.query('SELECT id FROM vai_tro WHERE ma = ? LIMIT 1', [ma_vaitro], (errRole, roleRows) => {
        if (!errRole && roleRows.length > 0) {
          const roleId = roleRows[0].id;
          db.query('DELETE FROM nguoi_dung_vai_tro WHERE nguoi_dung_id = ?', [id], () => {
            db.query(
              'INSERT INTO nguoi_dung_vai_tro (nguoi_dung_id, vai_tro_id) VALUES (?, ?)',
              [id, roleId],
              (errLink) => {
                if (errLink) console.error('Lỗi cập nhật vai trò:', errLink);
                return res.json({ message: 'Cập nhật người dùng thành công!' });
              }
            );
          });
        } else {
          return res.json({ message: 'Cập nhật người dùng thành công!' });
        }
      });
    } else {
      return res.json({ message: 'Cập nhật người dùng thành công!' });
    }
  });
});

// Xóa người dùng theo ID
app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM nguoi_dung_vai_tro WHERE nguoi_dung_id = ?', [id], (errLink) => {
    if (errLink) {
      console.error('Lỗi xóa liên kết vai trò:', errLink);
      return res.status(500).json({ error: errLink.message });
    }

    db.query('DELETE FROM nguoi_dung WHERE id_nguoi_dung = ?', [id], (err, result) => {
      if (err) {
        console.error('Lỗi xóa người dùng:', err);
        return res.status(500).json({ error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Không tìm thấy người dùng cần xóa' });
      }

      res.json({ message: 'Xóa người dùng thành công!' });
    });
  });
});

// 5. API lấy danh sách vai trò (CRUD /api/roles)
app.get('/api/roles', (req, res) => {
  const sql = 'SELECT id, ma, ten_vn, ten_en, icon FROM vai_tro ORDER BY id DESC';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

app.post('/api/roles', (req, res) => {
  const { id, ma, ten_vn, ten_en, icon } = req.body;
  const sql = id
    ? 'INSERT INTO vai_tro (id, ma, ten_vn, ten_en, icon) VALUES (?, ?, ?, ?, ?)'
    : 'INSERT INTO vai_tro (ma, ten_vn, ten_en, icon) VALUES (?, ?, ?, ?)';
  const params = id ? [id, ma, ten_vn, ten_en, icon || null] : [ma, ten_vn, ten_en, icon || null];
  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm vai trò thành công!', id: id || result.insertId });
  });
});

app.put('/api/roles/:id', (req, res) => {
  const { ma, ten_vn, ten_en, icon } = req.body;
  db.query(
    'UPDATE vai_tro SET ma=?, ten_vn=?, ten_en=?, icon=? WHERE id=?',
    [ma, ten_vn, ten_en, icon || null, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Cập nhật vai trò thành công!' });
    }
  );
});

app.delete('/api/roles/:id', (req, res) => {
  db.query('DELETE FROM vai_tro WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa vai trò thành công!' });
  });
});

// 8. API lấy thông tin người dùng theo tên
app.get('/api/user-info/:identifier', (req, res) => {
  const { identifier } = req.params;

  const sql = `
    SELECT id_nguoi_dung, ho_ten, ten_dangnhap
    FROM nguoi_dung 
    WHERE ten_dangnhap = ? OR ho_ten = ? 
    LIMIT 1
  `;

  db.query(sql, [identifier, identifier], (err, results) => {
    if (err) {
      console.error('Lỗi SQL:', err);
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng!' });
    }

    return res.json(results[0]);
  });
});

// 9. API lấy danh sách lớp
app.get('/api/classes', (req, res) => {
  const sql = 'SELECT DISTINCT lop FROM chuong_trinh WHERE lop IN (1, 2, 3) ORDER BY lop ASC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Lỗi SQL:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// 10. API lấy tên chương trình theo lớp
app.get('/api/program-name', (req, res) => {
  const lop = req.query.lop;
  const sql = 'SELECT ten_chuong_trinh FROM chuong_trinh WHERE lop = ?';

  db.query(sql, [lop], (err, results) => {
    if (err) {
      console.error('Lỗi SQL:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// 11. API lấy danh sách kỹ năng
app.get('/api/skills', (req, res) => {
  const { lop } = req.query;

  let sql = `
    SELECT 
      ky_nang.id_ky_nang,
      ky_nang.ma_ky_nang,
      ky_nang.ten_ky_nang,
      ky_nang.mo_ta,
      ky_nang.icon,
      ky_nang.lop,
      ky_nang.url_link,
      chuong_trinh.ten_chuong_trinh
    FROM ky_nang
    JOIN chuong_trinh ON ky_nang.lop = chuong_trinh.id_chuong_trinh
  `;
  const params = [];

  if (lop) {
    sql += ` WHERE ky_nang.lop = ?`;
    params.push(lop);
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error('Lỗi SQL:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// API phụ lấy id và username
app.get('/api/data', (req, res) => {
  const sql = 'SELECT id_nguoi_dung, ten_dangnhap FROM nguoi_dung';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// ============================================================
// API NHÓM BÀI ĐỌC (bai_doc + 4 bảng phụ)
// ============================================================

// ── 1. bai_doc ──
app.get('/api/bai-doc', (req, res) => {
  const { lop_id } = req.query;
  let sql = 'SELECT * FROM bai_doc';
  const params = [];
  if (lop_id) { sql += ' WHERE lop_id = ?'; params.push(lop_id); }
  sql += ' ORDER BY id DESC';
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/bai-doc/:id', (req, res) => {
  db.query('SELECT * FROM bai_doc WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy bài đọc' });
    res.json(results[0]);
  });
});

app.post('/api/bai-doc', (req, res) => {
  const { lop_id, chu_de_id, tuan_so, bai_so, ten_bai, hinh_anh_bai, tac_gia, noi_dung_day_du, thu_tu } = req.body;
  const sql = `INSERT INTO bai_doc (lop_id, chu_de_id, tuan_so, bai_so, ten_bai, hinh_anh_bai, tac_gia, noi_dung_day_du, thu_tu)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [lop_id, chu_de_id, tuan_so, bai_so, ten_bai, hinh_anh_bai, tac_gia, noi_dung_day_du, thu_tu || 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm bài đọc thành công!', id: result.insertId });
  });
});

app.put('/api/bai-doc/:id', (req, res) => {
  const { lop_id, chu_de_id, tuan_so, bai_so, ten_bai, hinh_anh_bai, tac_gia, noi_dung_day_du, thu_tu } = req.body;
  const sql = `UPDATE bai_doc SET lop_id=?, chu_de_id=?, tuan_so=?, bai_so=?, ten_bai=?, hinh_anh_bai=?, tac_gia=?, noi_dung_day_du=?, thu_tu=? WHERE id=?`;
  db.query(sql, [lop_id, chu_de_id, tuan_so, bai_so, ten_bai, hinh_anh_bai, tac_gia, noi_dung_day_du, thu_tu, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật thành công!' });
  });
});

app.delete('/api/bai-doc/:id', (req, res) => {
  db.query('DELETE FROM bai_doc WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa bài đọc thành công!' });
  });
});

// ── 2. doan_van ──
app.get('/api/doan-van', (req, res) => {
  const { bai_doc_id } = req.query;
  let sql = 'SELECT * FROM doan_van';
  const params = [];
  if (bai_doc_id) { sql += ' WHERE bai_doc_id = ?'; params.push(bai_doc_id); }
  sql += ' ORDER BY id DESC';
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/doan-van/:id', (req, res) => {
  db.query('SELECT * FROM doan_van WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy đoạn văn' });
    res.json(results[0]);
  });
});

app.post('/api/doan-van', (req, res) => {
  const { bai_doc_id, so_doan, noi_dung, ghi_chu } = req.body;
  const sql = 'INSERT INTO doan_van (bai_doc_id, so_doan, noi_dung, ghi_chu) VALUES (?, ?, ?, ?)';
  db.query(sql, [bai_doc_id, so_doan, noi_dung, ghi_chu], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm đoạn văn thành công!', id: result.insertId });
  });
});

app.put('/api/doan-van/:id', (req, res) => {
  const { bai_doc_id, so_doan, noi_dung, ghi_chu } = req.body;
  db.query('UPDATE doan_van SET bai_doc_id=?, so_doan=?, noi_dung=?, ghi_chu=? WHERE id=?',
    [bai_doc_id, so_doan, noi_dung, ghi_chu, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật đoạn văn thành công!' });
  });
});

app.delete('/api/doan-van/:id', (req, res) => {
  db.query('DELETE FROM doan_van WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa đoạn văn thành công!' });
  });
});

// ── 3. am_thanh_bai_doc ──
app.get('/api/am-thanh-bai-doc', (req, res) => {
  const { bai_doc_id, loai } = req.query;
  let sql = 'SELECT * FROM am_thanh_bai_doc WHERE 1=1';
  const params = [];
  if (bai_doc_id) { sql += ' AND bai_doc_id = ?'; params.push(bai_doc_id); }
  if (loai)       { sql += ' AND loai = ?';        params.push(loai); }
  sql += ' ORDER BY id DESC';
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/am-thanh-bai-doc/:id', (req, res) => {
  db.query('SELECT * FROM am_thanh_bai_doc WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy âm thanh' });
    res.json(results[0]);
  });
});

app.post('/api/am-thanh-bai-doc', (req, res) => {
  const { bai_doc_id, doan_id, loai, ma_key, duong_dan } = req.body;
  const sql = 'INSERT INTO am_thanh_bai_doc (bai_doc_id, doan_id, loai, ma_key, duong_dan) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [bai_doc_id, doan_id || null, loai || 'toan_bai', ma_key, duong_dan], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm âm thanh thành công!', id: result.insertId });
  });
});

app.put('/api/am-thanh-bai-doc/:id', (req, res) => {
  const { bai_doc_id, doan_id, loai, ma_key, duong_dan } = req.body;
  db.query('UPDATE am_thanh_bai_doc SET bai_doc_id=?, doan_id=?, loai=?, ma_key=?, duong_dan=? WHERE id=?',
    [bai_doc_id, doan_id || null, loai, ma_key, duong_dan, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật âm thanh thành công!' });
  });
});

app.delete('/api/am-thanh-bai-doc/:id', (req, res) => {
  db.query('DELETE FROM am_thanh_bai_doc WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa âm thanh thành công!' });
  });
});

// ── 4. tu_kho ──
app.get('/api/tu-kho', (req, res) => {
  const { bai_doc_id } = req.query;
  let sql = 'SELECT * FROM tu_kho';
  const params = [];
  if (bai_doc_id) { sql += ' WHERE bai_doc_id = ?'; params.push(bai_doc_id); }
  sql += ' ORDER BY id DESC';
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/tu-kho/:id', (req, res) => {
  db.query('SELECT * FROM tu_kho WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy từ khó' });
    res.json(results[0]);
  });
});

app.post('/api/tu-kho', (req, res) => {
  const { bai_doc_id, tu, giai_thich, am_thanh, ma_key, thu_tu } = req.body;
  const sql = 'INSERT INTO tu_kho (bai_doc_id, tu, giai_thich, am_thanh, ma_key, thu_tu) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [bai_doc_id, tu, giai_thich, am_thanh, ma_key, thu_tu || 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm từ khó thành công!', id: result.insertId });
  });
});

app.put('/api/tu-kho/:id', (req, res) => {
  const { bai_doc_id, tu, giai_thich, am_thanh, ma_key, thu_tu } = req.body;
  db.query('UPDATE tu_kho SET bai_doc_id=?, tu=?, giai_thich=?, am_thanh=?, ma_key=?, thu_tu=? WHERE id=?',
    [bai_doc_id, tu, giai_thich, am_thanh, ma_key, thu_tu, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật từ khó thành công!' });
  });
});

app.delete('/api/tu-kho/:id', (req, res) => {
  db.query('DELETE FROM tu_kho WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa từ khó thành công!' });
  });
});

// ── 5. cau_hoi_bai_doc ──
app.get('/api/cau-hoi-bai-doc', (req, res) => {
  const { bai_doc_id } = req.query;
  let sql = 'SELECT * FROM cau_hoi_bai_doc';
  const params = [];
  if (bai_doc_id) { sql += ' WHERE bai_doc_id = ?'; params.push(bai_doc_id); }
  sql += ' ORDER BY id DESC';
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/cau-hoi-bai-doc/:id', (req, res) => {
  db.query('SELECT * FROM cau_hoi_bai_doc WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy câu hỏi' });
    res.json(results[0]);
  });
});

app.post('/api/cau-hoi-bai-doc', (req, res) => {
  const { bai_doc_id, so_cau, noi_dung_cau, dap_an, am_thanh_cau, am_thanh_dap, ma_key_cau, ma_key_dap } = req.body;
  const sql = `INSERT INTO cau_hoi_bai_doc (bai_doc_id, so_cau, noi_dung_cau, dap_an, am_thanh_cau, am_thanh_dap, ma_key_cau, ma_key_dap)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [bai_doc_id, so_cau, noi_dung_cau, dap_an, am_thanh_cau, am_thanh_dap, ma_key_cau, ma_key_dap], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm câu hỏi thành công!', id: result.insertId });
  });
});

app.put('/api/cau-hoi-bai-doc/:id', (req, res) => {
  const { bai_doc_id, so_cau, noi_dung_cau, dap_an, am_thanh_cau, am_thanh_dap, ma_key_cau, ma_key_dap } = req.body;
  const sql = `UPDATE cau_hoi_bai_doc SET bai_doc_id=?, so_cau=?, noi_dung_cau=?, dap_an=?, am_thanh_cau=?, am_thanh_dap=?, ma_key_cau=?, ma_key_dap=? WHERE id=?`;
  db.query(sql, [bai_doc_id, so_cau, noi_dung_cau, dap_an, am_thanh_cau, am_thanh_dap, ma_key_cau, ma_key_dap, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật câu hỏi thành công!' });
  });
});

app.delete('/api/cau-hoi-bai-doc/:id', (req, res) => {
  db.query('DELETE FROM cau_hoi_bai_doc WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa câu hỏi thành công!' });
  });
});


// 2. Cấu hình thư mục lưu ảnh upload
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Mở public thư mục uploads để frontend xem được ảnh qua URL: http://localhost:5000/uploads/...
app.use('/uploads', express.static(uploadDir));

// Cấu hình lưu file với tên duy nhất
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });
// Bảng tuần học lớp 1 (so_tuan là PRIMARY KEY)
// ── GET Danh sách ──────────────────────────────────────────────────────────
app.get('/api/tuan-hoc-lop-1', (req, res) => {
  const sql = 'SELECT id, so_tuan, ten_tuan, thu_tu, hinh_anh FROM tuan_hoc_lop1 ORDER BY so_tuan DESC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ── GET Chi tiết theo khoá chính so_tuan ───────────────────────────────────
app.get('/api/tuan-hoc-lop-1/:so_tuan', (req, res) => {
  const sql = 'SELECT id, so_tuan, ten_tuan, thu_tu, hinh_anh FROM tuan_hoc_lop1 WHERE so_tuan = ?';
  db.query(sql, [req.params.so_tuan], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy tuần học' });
    res.json(results[0]);
  });
});

// ── POST Thêm mới (hỗ trợ cả JSON lẫn Upload file) ─────────────────────────
app.post('/api/tuan-hoc-lop-1', upload.single('hinh_anh'), (req, res) => {
  const { id, so_tuan, ten_tuan, thu_tu } = req.body;
  const hinh_anh = req.file ? `/uploads/${req.file.filename}` : (req.body.hinh_anh || null);

  // Cột `id` trong DB đang là INT UNSIGNED NOT NULL (không còn AUTO_INCREMENT),
  // nên tự động gán MAX(id) + 1 nếu client không truyền `id`
  db.query('SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM tuan_hoc_lop1', (errMax, maxRows) => {
    if (errMax) return res.status(500).json({ error: errMax.message });
    const rowId = id !== undefined && id !== null && id !== '' ? Number(id) : maxRows[0].nextId;
    const soTuanNum = Number(so_tuan);

    const sql = soTuanNum > 0
      ? `INSERT INTO tuan_hoc_lop1 (id, so_tuan, ten_tuan, hinh_anh, thu_tu) VALUES (?, ?, ?, ?, ?)`
      : `INSERT INTO tuan_hoc_lop1 (id, ten_tuan, hinh_anh, thu_tu) VALUES (?, ?, ?, ?)`;
    const params = soTuanNum > 0
      ? [rowId, soTuanNum, ten_tuan, hinh_anh, Number(thu_tu) || 1]
      : [rowId, ten_tuan, hinh_anh, Number(thu_tu) || 1];

    db.query(sql, params, (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({ error: `Số tuần ${soTuanNum} đã tồn tại! Vui lòng chọn số tuần khác.` });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        message: 'Thêm tuần học thành công!',
        so_tuan: soTuanNum || result.insertId,
        id: rowId,
        hinh_anh,
      });
    });
  });
});

// ── PUT Cập nhật theo khoá chính so_tuan ───────────────────────────────────
app.put('/api/tuan-hoc-lop-1/:so_tuan', upload.single('hinh_anh'), (req, res) => {
  const oldSoTuan = Number(req.params.so_tuan);
  const newSoTuan = req.body.so_tuan !== undefined && req.body.so_tuan !== '' ? Number(req.body.so_tuan) : oldSoTuan;
  const { ten_tuan, thu_tu } = req.body;
  const isChangingPk = newSoTuan !== oldSoTuan;

  let sql, params;
  if (req.file) {
    const hinh_anh = `/uploads/${req.file.filename}`;
    if (isChangingPk) {
      sql = `UPDATE tuan_hoc_lop1 SET so_tuan=?, ten_tuan=?, hinh_anh=?, thu_tu=? WHERE so_tuan = ?`;
      params = [newSoTuan, ten_tuan, hinh_anh, Number(thu_tu) || 1, oldSoTuan];
    } else {
      sql = `UPDATE tuan_hoc_lop1 SET ten_tuan=?, hinh_anh=?, thu_tu=? WHERE so_tuan = ?`;
      params = [ten_tuan, hinh_anh, Number(thu_tu) || 1, oldSoTuan];
    }
  } else {
    if (isChangingPk) {
      sql = `UPDATE tuan_hoc_lop1 SET so_tuan=?, ten_tuan=?, hinh_anh=COALESCE(?, hinh_anh), thu_tu=? WHERE so_tuan = ?`;
      params = [newSoTuan, ten_tuan, req.body.hinh_anh || null, Number(thu_tu) || 1, oldSoTuan];
    } else {
      sql = `UPDATE tuan_hoc_lop1 SET ten_tuan=?, hinh_anh=COALESCE(?, hinh_anh), thu_tu=? WHERE so_tuan = ?`;
      params = [ten_tuan, req.body.hinh_anh || null, Number(thu_tu) || 1, oldSoTuan];
    }
  }

  db.query(sql, params, (err) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({
          error: 'Không thể đổi Số tuần vì đã có bài học đang liên kết với tuần này!',
        });
      }
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ error: `Số tuần ${newSoTuan} đã tồn tại!` });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Cập nhật tuần học thành công!' });
  });
});

// ── DELETE Xóa theo khoá chính so_tuan ─────────────────────────────────────
app.delete('/api/tuan-hoc-lop-1/:so_tuan', (req, res) => {
  db.query('DELETE FROM tuan_hoc_lop1 WHERE so_tuan = ?', [req.params.so_tuan], (err) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({
          error: 'Không thể xoá tuần học này vì đang có bài học thuộc tuần này! Vui lòng xoá hoặc chuyển bài học sang tuần khác trước.',
        });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Xóa tuần học thành công!' });
  });
});

// Bảng bài học lớp 1 phần 1 (tuan_id là FOREIGN KEY tham chiếu tuan_hoc_lop1.so_tuan)

// ── GET Danh sách (JOIN tuan_hoc_lop1 qua tuan_id = so_tuan) ───────────────
app.get('/api/baihoc-lop1', (req, res) => {
  const { tuan_id } = req.query;
  let sql = `
    SELECT b.id, b.tuan_id, t.so_tuan, t.ten_tuan, b.ten_bai_hoc, b.hinh_anh_bai, b.thu_tu
    FROM bai_hoc_lop1_phan1 b
    LEFT JOIN tuan_hoc_lop1 t ON b.tuan_id = t.so_tuan
  `;
  const params = [];
  if (tuan_id !== undefined && tuan_id !== '') {
    sql += ' WHERE b.tuan_id = ?';
    params.push(Number(tuan_id));
  }
  sql += ' ORDER BY b.id DESC';
  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ── GET Chi tiết ───────────────────────────────────────────────────────────
app.get('/api/baihoc-lop1/:id', (req, res) => {
  const sql = `
    SELECT b.id, b.tuan_id, t.so_tuan, t.ten_tuan, b.ten_bai_hoc, b.hinh_anh_bai, b.thu_tu
    FROM bai_hoc_lop1_phan1 b
    LEFT JOIN tuan_hoc_lop1 t ON b.tuan_id = t.so_tuan
    WHERE b.id = ?
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy bài học' });
    res.json(results[0]);
  });
});

// ── POST Thêm mới (hỗ trợ cả JSON lẫn Upload file) ─────────────────────────
app.post('/api/baihoc-lop1', upload.single('hinh_anh_bai'), (req, res) => {
  const { tuan_id, ten_bai_hoc, thu_tu } = req.body;
  const hinh_anh_bai = req.file ? `/uploads/${req.file.filename}` : (req.body.hinh_anh_bai || null);

  const sql = `INSERT INTO bai_hoc_lop1_phan1 (tuan_id, ten_bai_hoc, hinh_anh_bai, thu_tu) VALUES (?, ?, ?, ?)`;
  db.query(sql, [Number(tuan_id), ten_bai_hoc, hinh_anh_bai, Number(thu_tu) || 1], (err, result) => {
    if (err) {
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ error: `Tuần học (so_tuan = ${tuan_id}) không tồn tại trong bảng tuần học!` });
      }
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: 'Thêm bài học thành công!', id: result.insertId, hinh_anh_bai });
  });
});

// ── PUT Cập nhật ───────────────────────────────────────────────────────────
app.put('/api/baihoc-lop1/:id', upload.single('hinh_anh_bai'), (req, res) => {
  const { tuan_id, ten_bai_hoc, thu_tu } = req.body;

  let sql, params;
  if (req.file) {
    const hinh_anh_bai = `/uploads/${req.file.filename}`;
    sql = `UPDATE bai_hoc_lop1_phan1 SET tuan_id=?, ten_bai_hoc=?, hinh_anh_bai=?, thu_tu=? WHERE id = ?`;
    params = [Number(tuan_id), ten_bai_hoc, hinh_anh_bai, Number(thu_tu) || 1, req.params.id];
  } else {
    sql = `UPDATE bai_hoc_lop1_phan1 SET tuan_id=?, ten_bai_hoc=?, hinh_anh_bai=COALESCE(?, hinh_anh_bai), thu_tu=? WHERE id = ?`;
    params = [Number(tuan_id), ten_bai_hoc, req.body.hinh_anh_bai || null, Number(thu_tu) || 1, req.params.id];
  }

  db.query(sql, params, (err) => {
    if (err) {
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ error: `Tuần học (so_tuan = ${tuan_id}) không tồn tại trong bảng tuần học!` });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Cập nhật bài học thành công!' });
  });
});

// ── DELETE Xóa ─────────────────────────────────────────────────────────────
app.delete('/api/baihoc-lop1/:id', (req, res) => {
  db.query('DELETE FROM bai_hoc_lop1_phan1 WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(400).json({
          error: 'Không thể xoá bài học này vì đang có dữ liệu chữ/âm/vần hoặc tiến trình học sinh liên kết!',
        });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Xóa bài học thành công!' });
  });
});

// bảng chu_am_van kết nối liên tiếp với bảng am_thanh_chu_am
// ── GET Danh sách (Kết nối 3 bảng hiển thị đủ 13 cột) ──────────────────────
app.get('/api/chu-am-van', (req, res) => {
  const sql = `
    SELECT 
      b.tuan_id AS tuan_id,
      c.id AS chu_am_id,
      b.ten_bai_hoc AS ten_bai_hoc,
      c.noi_dung AS noi_dung,
      c.cach_doc AS cach_doc,
      c.cach_doc_danh_van AS cach_doc_danh_van,
      c.kieu_hien_thi AS kieu_hien_thi,
      c.hinh_minh_hoa AS hinh_minh_hoa,
      c.la_chu_cai AS la_chu_cai,
      c.thanh_dieu AS thanh_dieu,
      a.loai_am AS loai_am,
      a.ma_key AS ma_key,
      a.duong_dan AS duong_dan,
      c.id AS id,
      c.bai_hoc_id,
      c.thu_tu
    FROM chu_am_van c
    LEFT JOIN bai_hoc_lop1_phan1 b ON c.bai_hoc_id = b.id
    LEFT JOIN am_thanh_chu_am a ON c.id = a.chu_am_id
    ORDER BY c.id DESC, a.id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ── GET Chi tiết ───────────────────────────────────────────────────────────
app.get('/api/chu-am-van/:id', (req, res) => {
  const sql = `
    SELECT 
      b.tuan_id AS tuan_id,
      c.id AS chu_am_id,
      b.ten_bai_hoc AS ten_bai_hoc,
      c.noi_dung AS noi_dung,
      c.cach_doc AS cach_doc,
      c.cach_doc_danh_van AS cach_doc_danh_van,
      c.kieu_hien_thi AS kieu_hien_thi,
      c.hinh_minh_hoa AS hinh_minh_hoa,
      c.la_chu_cai AS la_chu_cai,
      c.thanh_dieu AS thanh_dieu,
      a.loai_am AS loai_am,
      a.ma_key AS ma_key,
      a.duong_dan AS duong_dan,
      c.id AS id,
      c.bai_hoc_id
    FROM chu_am_van c
    LEFT JOIN bai_hoc_lop1_phan1 b ON c.bai_hoc_id = b.id
    LEFT JOIN am_thanh_chu_am a ON c.id = a.chu_am_id
    WHERE c.id = ?
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy chữ/âm/vần' });
    res.json(results[0]);
  });
});

// ── POST Thêm mới chữ/âm/vần ───────────────────────────────────────────────
app.post('/api/chu-am-van', upload.single('hinh_minh_hoa'), (req, res) => {
  const { bai_hoc_id, noi_dung, cach_doc, cach_doc_danh_van, kieu_hien_thi, la_chu_cai, thanh_dieu, thu_tu } = req.body;
  const hinh_minh_hoa = req.file ? `/uploads/${req.file.filename}` : (req.body.hinh_minh_hoa || null);

  const sql = `INSERT INTO chu_am_van (bai_hoc_id, noi_dung, cach_doc, cach_doc_danh_van, kieu_hien_thi, hinh_minh_hoa, la_chu_cai, thanh_dieu, thu_tu) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [Number(bai_hoc_id), noi_dung, cach_doc, cach_doc_danh_van, Number(kieu_hien_thi) || 1, hinh_minh_hoa, Number(la_chu_cai) || 0, thanh_dieu, Number(thu_tu) || 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm chữ/âm/vần thành công!', id: result.insertId, hinh_minh_hoa });
  });
});

// ── PUT Cập nhật chữ/âm/vần ────────────────────────────────────────────────
app.put('/api/chu-am-van/:id', upload.single('hinh_minh_hoa'), (req, res) => {
  const { bai_hoc_id, noi_dung, cach_doc, cach_doc_danh_van, kieu_hien_thi, la_chu_cai, thanh_dieu, thu_tu } = req.body;

  let sql, params;
  if (req.file) {
    const hinh_minh_hoa = `/uploads/${req.file.filename}`;
    sql = `UPDATE chu_am_van SET bai_hoc_id=?, noi_dung=?, cach_doc=?, cach_doc_danh_van=?, kieu_hien_thi=?, hinh_minh_hoa=?, la_chu_cai=?, thanh_dieu=?, thu_tu=? WHERE id = ?`;
    params = [Number(bai_hoc_id), noi_dung, cach_doc, cach_doc_danh_van, Number(kieu_hien_thi) || 1, hinh_minh_hoa, Number(la_chu_cai) || 0, thanh_dieu, Number(thu_tu) || 1, req.params.id];
  } else {
    sql = `UPDATE chu_am_van SET bai_hoc_id=?, noi_dung=?, cach_doc=?, cach_doc_danh_van=?, kieu_hien_thi=?, hinh_minh_hoa=COALESCE(?, hinh_minh_hoa), la_chu_cai=?, thanh_dieu=?, thu_tu=? WHERE id = ?`;
    params = [Number(bai_hoc_id), noi_dung, cach_doc, cach_doc_danh_van, Number(kieu_hien_thi) || 1, req.body.hinh_minh_hoa || null, Number(la_chu_cai) || 0, thanh_dieu, Number(thu_tu) || 1, req.params.id];
  }

  db.query(sql, params, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật chữ/âm/vần thành công!' });
  });
});

// ── DELETE Xóa chữ/âm/vần ──────────────────────────────────────────────────
app.delete('/api/chu-am-van/:id', (req, res) => {
  db.query('DELETE FROM chu_am_van WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa chữ/âm/vần thành công!' });
  });
});

// ============================================================================
// ── PHÂN VÙNG: NGƯỜI NƯỚC NGOÀI (bai_hoc_nn, phan_bai_nn, bai_tap_ky_nang, tu_vung, cau_hoi_nn, ket_qua_chinh_ta, ky_nang)
// ============================================================================

// 1. BAI_HOC_NN (Danh sách bài học / chủ đề)
app.get('/api/bai-hoc-nn', (req, res) => {
  const { loai_phan, cap_do } = req.query;
  let sql = 'SELECT * FROM bai_hoc_nn';
  const conditions = [];
  const params = [];

  if (loai_phan) {
    conditions.push('loai_phan = ?');
    params.push(loai_phan);
  }
  if (cap_do) {
    conditions.push('cap_do = ?');
    params.push(cap_do);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY id DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/bai-hoc-nn/:id', (req, res) => {
  db.query('SELECT * FROM bai_hoc_nn WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy bài học' });
    res.json(results[0]);
  });
});

app.post('/api/bai-hoc-nn', (req, res) => {
  const {
    loai_phan,
    ma_bai,
    bo_bai,
    so_bai,
    ten_bai_vn,
    ten_bai_en,
    mo_ta_vn,
    mo_ta_en,
    cap_do,
    thu_tu,
    trang_thai,
    roadmap_x,
    roadmap_y,
  } = req.body;

  const sql = `
    INSERT INTO bai_hoc_nn 
    (loai_phan, ma_bai, bo_bai, so_bai, ten_bai_vn, ten_bai_en, mo_ta_vn, mo_ta_en, cap_do, thu_tu, trang_thai, roadmap_x, roadmap_y)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    loai_phan || 'chu_de',
    ma_bai,
    Number(bo_bai) || 1,
    Number(so_bai) || 1,
    ten_bai_vn,
    ten_bai_en || '',
    mo_ta_vn || null,
    mo_ta_en || null,
    cap_do || 'A1',
    Number(thu_tu) || 1,
    trang_thai !== undefined ? Number(trang_thai) : 1,
    roadmap_x !== undefined ? Number(roadmap_x) : 50,
    roadmap_y !== undefined ? Number(roadmap_y) : 50,
  ];

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, message: 'Thêm bài học/chủ đề thành công!' });
  });
});

app.put('/api/bai-hoc-nn/:id', (req, res) => {
  const {
    loai_phan,
    ma_bai,
    bo_bai,
    so_bai,
    ten_bai_vn,
    ten_bai_en,
    mo_ta_vn,
    mo_ta_en,
    cap_do,
    thu_tu,
    trang_thai,
    roadmap_x,
    roadmap_y,
  } = req.body;

  const hasTenBaiVn = Object.prototype.hasOwnProperty.call(req.body, 'ten_bai_vn');
  const hasTenBaiEn = Object.prototype.hasOwnProperty.call(req.body, 'ten_bai_en');
  const hasMoTaVn = Object.prototype.hasOwnProperty.call(req.body, 'mo_ta_vn');
  const hasMoTaEn = Object.prototype.hasOwnProperty.call(req.body, 'mo_ta_en');

  const sql = `
    UPDATE bai_hoc_nn SET 
      loai_phan = COALESCE(?, loai_phan),
      ma_bai = COALESCE(?, ma_bai),
      bo_bai = COALESCE(?, bo_bai),
      so_bai = COALESCE(?, so_bai),
      ten_bai_vn = IF(? = 1, ?, ten_bai_vn),
      ten_bai_en = IF(? = 1, ?, ten_bai_en),
      mo_ta_vn = IF(? = 1, ?, mo_ta_vn),
      mo_ta_en = IF(? = 1, ?, mo_ta_en),
      cap_do = COALESCE(?, cap_do),
      thu_tu = COALESCE(?, thu_tu),
      trang_thai = COALESCE(?, trang_thai),
      roadmap_x = COALESCE(?, roadmap_x),
      roadmap_y = COALESCE(?, roadmap_y)
    WHERE id = ?
  `;

  const params = [
    loai_phan ?? null,
    ma_bai ?? null,
    bo_bai !== undefined ? Number(bo_bai) : null,
    so_bai !== undefined ? Number(so_bai) : null,
    hasTenBaiVn ? 1 : 0,
    ten_bai_vn ?? '',
    hasTenBaiEn ? 1 : 0,
    ten_bai_en ?? '',
    hasMoTaVn ? 1 : 0,
    mo_ta_vn || null,
    hasMoTaEn ? 1 : 0,
    mo_ta_en || null,
    cap_do ?? null,
    thu_tu !== undefined ? Number(thu_tu) : null,
    trang_thai !== undefined ? Number(trang_thai) : null,
    roadmap_x !== undefined ? Number(roadmap_x) : null,
    roadmap_y !== undefined ? Number(roadmap_y) : null,
    req.params.id,
  ];

  db.query(sql, params, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật bài học/chủ đề thành công!' });
  });
});

app.delete('/api/bai-hoc-nn/:id', (req, res) => {
  db.query('DELETE FROM bai_hoc_nn WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa bài học/chủ đề thành công!' });
  });
});

// 2. PHAN_BAI_NN (Các phần nội dung nhỏ bên trong bài học)
app.get('/api/phan-bai-nn', (req, res) => {
  const { bai_hoc_id } = req.query;
  let sql = `
    SELECT p.*, b.ten_bai_vn, b.ten_bai_en, b.ma_bai, b.cap_do, b.loai_phan
    FROM phan_bai_nn p
    LEFT JOIN bai_hoc_nn b ON p.bai_hoc_id = b.id
  `;
  const params = [];
  if (bai_hoc_id) {
    sql += ' WHERE p.bai_hoc_id = ?';
    params.push(bai_hoc_id);
  }
  sql += ' ORDER BY p.id DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/phan-bai-nn', (req, res) => {
  const { bai_hoc_id, so_phan, ten_phan_vn, ten_phan_en, noi_dung } = req.body;
  const sql = `
    INSERT INTO phan_bai_nn (bai_hoc_id, so_phan, ten_phan_vn, ten_phan_en, noi_dung)
    VALUES (?, ?, ?, ?, ?)
  `;
  db.query(
    sql,
    [Number(bai_hoc_id), Number(so_phan) || 1, ten_phan_vn, ten_phan_en || '', noi_dung || ''],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: 'Thêm phần bài thành công!' });
    }
  );
});

app.put('/api/phan-bai-nn/:id', (req, res) => {
  const { so_phan, ten_phan_vn, ten_phan_en, noi_dung } = req.body;
  const hasTenVn = Object.prototype.hasOwnProperty.call(req.body, 'ten_phan_vn');
  const hasTenEn = Object.prototype.hasOwnProperty.call(req.body, 'ten_phan_en');
  const hasNoiDung = Object.prototype.hasOwnProperty.call(req.body, 'noi_dung');

  const sql = `
    UPDATE phan_bai_nn SET
      so_phan = COALESCE(?, so_phan),
      ten_phan_vn = IF(? = 1, ?, ten_phan_vn),
      ten_phan_en = IF(? = 1, ?, ten_phan_en),
      noi_dung = IF(? = 1, ?, noi_dung)
    WHERE id = ?
  `;
  db.query(
    sql,
    [
      so_phan !== undefined ? Number(so_phan) : null,
      hasTenVn ? 1 : 0,
      ten_phan_vn ?? '',
      hasTenEn ? 1 : 0,
      ten_phan_en ?? '',
      hasNoiDung ? 1 : 0,
      noi_dung ?? '',
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Cập nhật phần bài thành công!' });
    }
  );
});

app.delete('/api/phan-bai-nn/:id', (req, res) => {
  db.query('DELETE FROM phan_bai_nn WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa phần bài thành công!' });
  });
});

// 3. KY_NANG (Danh sách kỹ năng)
app.get('/api/ky-nang-nn', (req, res) => {
  db.query('SELECT * FROM ky_nang ORDER BY id_ky_nang DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// 4. BAI_TAP_KY_NANG (Bài tập theo kỹ năng)
app.get('/api/bai-tap-ky-nang', (req, res) => {
  const { bai_hoc_id, ky_nang_id } = req.query;
  let sql = `
    SELECT b.*, k.ten_ky_nang, k.ma_ky_nang, k.icon as ky_nang_icon
    FROM bai_tap_ky_nang b
    LEFT JOIN ky_nang k ON b.ky_nang_id = k.id_ky_nang
  `;
  const conditions = [];
  const params = [];

  if (bai_hoc_id) {
    conditions.push('b.bai_hoc_id = ?');
    params.push(bai_hoc_id);
  }
  if (ky_nang_id) {
    conditions.push('b.ky_nang_id = ?');
    params.push(ky_nang_id);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY b.id DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/bai-tap-ky-nang', upload.fields([{ name: 'am_thanh' }, { name: 'hinh_anh' }]), (req, res) => {
  const { bai_hoc_id, ky_nang_id, tu_tv, goi_y, thu_tu } = req.body;
  const am_thanh = req.files && req.files['am_thanh'] ? `/uploads/${req.files['am_thanh'][0].filename}` : req.body.am_thanh || null;
  const hinh_anh = req.files && req.files['hinh_anh'] ? `/uploads/${req.files['hinh_anh'][0].filename}` : req.body.hinh_anh || null;

  const sql = `
    INSERT INTO bai_tap_ky_nang (bai_hoc_id, ky_nang_id, tu_tv, goi_y, am_thanh, hinh_anh, thu_tu)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(
    sql,
    [Number(bai_hoc_id), Number(ky_nang_id), tu_tv, goi_y || null, am_thanh, hinh_anh, Number(thu_tu) || 1],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: 'Thêm bài tập kỹ năng thành công!' });
    }
  );
});

app.put('/api/bai-tap-ky-nang/:id', upload.fields([{ name: 'am_thanh' }, { name: 'hinh_anh' }]), (req, res) => {
  const { bai_hoc_id, ky_nang_id, tu_tv, goi_y, thu_tu } = req.body;
  const hasTuTv = Object.prototype.hasOwnProperty.call(req.body, 'tu_tv');
  const hasGoiY = Object.prototype.hasOwnProperty.call(req.body, 'goi_y');
  const hasAmThanh = Object.prototype.hasOwnProperty.call(req.body, 'am_thanh') || Boolean(req.files && req.files['am_thanh']);
  const hasHinhAnh = Object.prototype.hasOwnProperty.call(req.body, 'hinh_anh') || Boolean(req.files && req.files['hinh_anh']);

  let am_thanh = req.body.am_thanh || null;
  let hinh_anh = req.body.hinh_anh || null;
  if (req.files && req.files['am_thanh']) am_thanh = `/uploads/${req.files['am_thanh'][0].filename}`;
  if (req.files && req.files['hinh_anh']) hinh_anh = `/uploads/${req.files['hinh_anh'][0].filename}`;

  const sql = `
    UPDATE bai_tap_ky_nang SET
      bai_hoc_id = COALESCE(?, bai_hoc_id),
      ky_nang_id = COALESCE(?, ky_nang_id),
      tu_tv = IF(? = 1, ?, tu_tv),
      goi_y = IF(? = 1, ?, goi_y),
      am_thanh = IF(? = 1, ?, am_thanh),
      hinh_anh = IF(? = 1, ?, hinh_anh),
      thu_tu = COALESCE(?, thu_tu)
    WHERE id = ?
  `;
  db.query(
    sql,
    [
      bai_hoc_id ?? null,
      ky_nang_id ?? null,
      hasTuTv ? 1 : 0,
      tu_tv ?? '',
      hasGoiY ? 1 : 0,
      goi_y || null,
      hasAmThanh ? 1 : 0,
      am_thanh,
      hasHinhAnh ? 1 : 0,
      hinh_anh,
      thu_tu ?? null,
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Cập nhật bài tập kỹ năng thành công!' });
    }
  );
});

app.delete('/api/bai-tap-ky-nang/:id', (req, res) => {
  db.query('DELETE FROM bai_tap_ky_nang WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa bài tập kỹ năng thành công!' });
  });
});

// 5. TU_VUNG (Bảng từ vựng từng bài học)
app.get('/api/tu-vung', (req, res) => {
  const { bai_hoc_id } = req.query;
  let sql = 'SELECT * FROM tu_vung';
  const params = [];
  if (bai_hoc_id) {
    sql += ' WHERE bai_hoc_id = ?';
    params.push(bai_hoc_id);
  }
  sql += ' ORDER BY id DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/tu-vung', upload.fields([{ name: 'am_thanh' }, { name: 'hinh_anh' }]), (req, res) => {
  const { bai_hoc_id, tu_tv, loai_tu, nghia_en, vi_du, thu_tu } = req.body;
  const am_thanh = req.files && req.files['am_thanh'] ? `/uploads/${req.files['am_thanh'][0].filename}` : req.body.am_thanh || null;
  const hinh_anh = req.files && req.files['hinh_anh'] ? `/uploads/${req.files['hinh_anh'][0].filename}` : req.body.hinh_anh || null;

  const sql = `
    INSERT INTO tu_vung (bai_hoc_id, tu_tv, loai_tu, nghia_en, am_thanh, hinh_anh, vi_du, thu_tu)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(
    sql,
    [Number(bai_hoc_id), tu_tv, loai_tu || 'N', nghia_en, am_thanh, hinh_anh, vi_du || null, Number(thu_tu) || 1],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: 'Thêm từ vựng thành công!' });
    }
  );
});

app.put('/api/tu-vung/:id', upload.fields([{ name: 'am_thanh' }, { name: 'hinh_anh' }]), (req, res) => {
  const { bai_hoc_id, tu_tv, loai_tu, nghia_en, vi_du, thu_tu } = req.body;
  const hasTuTv = Object.prototype.hasOwnProperty.call(req.body, 'tu_tv');
  const hasNghiaEn = Object.prototype.hasOwnProperty.call(req.body, 'nghia_en');
  const hasViDu = Object.prototype.hasOwnProperty.call(req.body, 'vi_du');
  const hasAmThanh = Object.prototype.hasOwnProperty.call(req.body, 'am_thanh') || Boolean(req.files && req.files['am_thanh']);
  const hasHinhAnh = Object.prototype.hasOwnProperty.call(req.body, 'hinh_anh') || Boolean(req.files && req.files['hinh_anh']);

  let am_thanh = req.body.am_thanh || null;
  let hinh_anh = req.body.hinh_anh || null;
  if (req.files && req.files['am_thanh']) am_thanh = `/uploads/${req.files['am_thanh'][0].filename}`;
  if (req.files && req.files['hinh_anh']) hinh_anh = `/uploads/${req.files['hinh_anh'][0].filename}`;

  const sql = `
    UPDATE tu_vung SET
      bai_hoc_id = COALESCE(?, bai_hoc_id),
      tu_tv = IF(? = 1, ?, tu_tv),
      loai_tu = COALESCE(?, loai_tu),
      nghia_en = IF(? = 1, ?, nghia_en),
      am_thanh = IF(? = 1, ?, am_thanh),
      hinh_anh = IF(? = 1, ?, hinh_anh),
      vi_du = IF(? = 1, ?, vi_du),
      thu_tu = COALESCE(?, thu_tu)
    WHERE id = ?
  `;
  db.query(
    sql,
    [
      bai_hoc_id ?? null,
      hasTuTv ? 1 : 0,
      tu_tv ?? '',
      loai_tu ?? null,
      hasNghiaEn ? 1 : 0,
      nghia_en ?? '',
      hasAmThanh ? 1 : 0,
      am_thanh,
      hasHinhAnh ? 1 : 0,
      hinh_anh,
      hasViDu ? 1 : 0,
      vi_du || null,
      thu_tu ?? null,
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Cập nhật từ vựng thành công!' });
    }
  );
});

app.delete('/api/tu-vung/:id', (req, res) => {
  db.query('DELETE FROM tu_vung WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa từ vựng thành công!' });
  });
});

// 6. CAU_HOI_NN (Ngân hàng câu hỏi bài tập 5 dạng)
app.get('/api/cau-hoi-nn', (req, res) => {
  const { bai_hoc_id, dang_bai } = req.query;
  let sql = 'SELECT * FROM cau_hoi_nn';
  const conditions = [];
  const params = [];

  if (bai_hoc_id) {
    conditions.push('bai_hoc_id = ?');
    params.push(bai_hoc_id);
  }
  if (dang_bai) {
    conditions.push('dang_bai = ?');
    params.push(dang_bai);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY id DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const formatted = results.map(r => {
      if (typeof r.du_lieu_phuong_an === 'string') {
        try { r.du_lieu_phuong_an = JSON.parse(r.du_lieu_phuong_an); } catch (e) {}
      }
      return r;
    });
    res.json(formatted);
  });
});

app.post('/api/cau-hoi-nn', upload.fields([{ name: 'am_thanh' }, { name: 'hinh_anh' }]), (req, res) => {
  const {
    bai_hoc_id,
    dang_bai,
    phan_loai_phu,
    de_bai,
    chu_thich,
    du_lieu_phuong_an,
    dap_an_chuan,
    hien_thi,
    thu_tu,
  } = req.body;

  const am_thanh = req.files && req.files['am_thanh'] ? `/uploads/${req.files['am_thanh'][0].filename}` : req.body.am_thanh || null;
  const hinh_anh = req.files && req.files['hinh_anh'] ? `/uploads/${req.files['hinh_anh'][0].filename}` : req.body.hinh_anh || null;

  let optionsJson = du_lieu_phuong_an;
  if (typeof optionsJson === 'string') {
    try {
      optionsJson = JSON.parse(optionsJson);
    } catch {
      optionsJson = { text: du_lieu_phuong_an };
    }
  }

  const sql = `
    INSERT INTO cau_hoi_nn 
    (bai_hoc_id, dang_bai, phan_loai_phu, de_bai, chu_thich, du_lieu_phuong_an, dap_an_chuan, am_thanh, hinh_anh, hien_thi, thu_tu)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      Number(bai_hoc_id),
      dang_bai || 'trac_nghiem',
      phan_loai_phu || null,
      de_bai,
      chu_thich || null,
      JSON.stringify(optionsJson || {}),
      dap_an_chuan,
      am_thanh,
      hinh_anh,
      hien_thi !== undefined ? Number(hien_thi) : 1,
      Number(thu_tu) || 1,
    ],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: 'Thêm câu hỏi thành công!' });
    }
  );
});

app.put('/api/cau-hoi-nn/:id', upload.fields([{ name: 'am_thanh' }, { name: 'hinh_anh' }]), (req, res) => {
  const {
    bai_hoc_id,
    dang_bai,
    phan_loai_phu,
    de_bai,
    chu_thich,
    du_lieu_phuong_an,
    dap_an_chuan,
    hien_thi,
    thu_tu,
  } = req.body;

  const hasPhanLoai = Object.prototype.hasOwnProperty.call(req.body, 'phan_loai_phu');
  const hasDeBai = Object.prototype.hasOwnProperty.call(req.body, 'de_bai');
  const hasChuThich = Object.prototype.hasOwnProperty.call(req.body, 'chu_thich');
  const hasPhuongAn = Object.prototype.hasOwnProperty.call(req.body, 'du_lieu_phuong_an');
  const hasDapAn = Object.prototype.hasOwnProperty.call(req.body, 'dap_an_chuan');
  const hasAmThanh =
    Object.prototype.hasOwnProperty.call(req.body, 'am_thanh') ||
    !!(req.files && req.files['am_thanh']);
  const hasHinhAnh =
    Object.prototype.hasOwnProperty.call(req.body, 'hinh_anh') ||
    !!(req.files && req.files['hinh_anh']);

  let am_thanh = req.body.am_thanh || null;
  let hinh_anh = req.body.hinh_anh || null;
  if (req.files && req.files['am_thanh']) am_thanh = `/uploads/${req.files['am_thanh'][0].filename}`;
  if (req.files && req.files['hinh_anh']) hinh_anh = `/uploads/${req.files['hinh_anh'][0].filename}`;

  let optionsJson = du_lieu_phuong_an;
  if (typeof optionsJson === 'string') {
    try {
      optionsJson = JSON.parse(optionsJson);
    } catch {
      optionsJson = { mode: 'manual', text: du_lieu_phuong_an };
    }
  }

  const sql = `
    UPDATE cau_hoi_nn SET
      bai_hoc_id = COALESCE(?, bai_hoc_id),
      dang_bai = COALESCE(?, dang_bai),
      phan_loai_phu = IF(? = 1, ?, phan_loai_phu),
      de_bai = IF(? = 1, ?, de_bai),
      chu_thich = IF(? = 1, ?, chu_thich),
      du_lieu_phuong_an = IF(? = 1, ?, du_lieu_phuong_an),
      dap_an_chuan = IF(? = 1, ?, dap_an_chuan),
      am_thanh = IF(? = 1, ?, am_thanh),
      hinh_anh = IF(? = 1, ?, hinh_anh),
      hien_thi = COALESCE(?, hien_thi),
      thu_tu = COALESCE(?, thu_tu)
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      bai_hoc_id ?? null,
      dang_bai ?? null,
      hasPhanLoai ? 1 : 0,
      phan_loai_phu || null,
      hasDeBai ? 1 : 0,
      de_bai ?? '',
      hasChuThich ? 1 : 0,
      chu_thich || null,
      hasPhuongAn ? 1 : 0,
      JSON.stringify(optionsJson || { mode: 'manual', text: '' }),
      hasDapAn ? 1 : 0,
      dap_an_chuan ?? '',
      hasAmThanh ? 1 : 0,
      am_thanh,
      hasHinhAnh ? 1 : 0,
      hinh_anh,
      hien_thi ?? null,
      thu_tu ?? null,
      req.params.id,
    ],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Cập nhật câu hỏi thành công!' });
    }
  );
});

app.delete('/api/cau-hoi-nn/:id', (req, res) => {
  db.query('DELETE FROM cau_hoi_nn WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa câu hỏi thành công!' });
  });
});

// 7. KET_QUA_CHINH_TA (Lịch sử kết quả bài tập chính tả)
app.get('/api/ket-qua-chinh-ta', (req, res) => {
  const { nguoi_dung_id } = req.query;
  let sql = `
    SELECT k.*, u.ho_ten, u.ten_dangnhap, b.tu_tv, b.goi_y
    FROM ket_qua_chinh_ta k
    LEFT JOIN nguoi_dung u ON k.nguoi_dung_id = u.id_nguoi_dung
    LEFT JOIN bai_tap_ky_nang b ON k.bai_tap_id = b.id
  `;
  const params = [];
  if (nguoi_dung_id) {
    sql += ' WHERE k.nguoi_dung_id = ?';
    params.push(nguoi_dung_id);
  }
  sql += ' ORDER BY k.ngay_lam DESC';

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/ket-qua-chinh-ta', (req, res) => {
  const { nguoi_dung_id, bai_tap_id, dap_an_nguoi_dung, dung_sai } = req.body;
  const sql = `
    INSERT INTO ket_qua_chinh_ta (nguoi_dung_id, bai_tap_id, dap_an_nguoi_dung, dung_sai)
    VALUES (?, ?, ?, ?)
  `;
  db.query(
    sql,
    [Number(nguoi_dung_id), Number(bai_tap_id), dap_an_nguoi_dung, Number(dung_sai) || 0],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: 'Ghi nhận kết quả chính tả thành công!' });
    }
  );
});









// ============================================================================
// HỆ THỐNG CRUD TRỰC TIẾP CHO TOÀN BỘ 39 BẢNG SQL (luyenviet_chinhta_vn_1thang10)
// ============================================================================

// API upload file dùng chung cho ảnh / âm thanh / video
app.post('/api/upload-file', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Không nhận được file tải lên' });
  }
  res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename });
});

// API thống kê tổng quan trực tiếp từ MySQL
app.get('/api/dashboard-stats', (req, res) => {
  const queries = {
    nguoi_dung: 'SELECT COUNT(*) AS cnt FROM nguoi_dung',
    bai_doc: 'SELECT COUNT(*) AS cnt FROM bai_doc',
    bai_hoc_nn: 'SELECT COUNT(*) AS cnt FROM bai_hoc_nn',
    tu_vung: 'SELECT COUNT(*) AS cnt FROM tu_vung',
    cau_hoi_nn: 'SELECT COUNT(*) AS cnt FROM cau_hoi_nn',
    tu_vung_vung_mien: 'SELECT COUNT(*) AS cnt FROM tu_vung_vung_mien',
    bai_chinh_ta_hs: 'SELECT COUNT(*) AS cnt FROM bai_chinh_ta_hs',
    bai_luyen_viet: 'SELECT COUNT(*) AS cnt FROM bai_luyen_viet',
  };

  const keys = Object.keys(queries);
  const stats = {};
  let pending = keys.length;

  keys.forEach((key) => {
    db.query(queries[key], (err, rows) => {
      stats[key] = !err && rows && rows[0] ? rows[0].cnt : 0;
      pending -= 1;
      if (pending === 0) {
        res.json(stats);
      }
    });
  });
});

const SQL_TABLES_CONFIG = {
  am_thanh_bai_doc: {
    pk: 'id',
    cols: ['bai_doc_id', 'doan_id', 'loai', 'ma_key', 'duong_dan'],
    orderBy: 'id DESC',
  },
  am_thanh_chu_am: {
    pk: 'id',
    cols: ['chu_am_id', 'loai_am', 'ma_key', 'duong_dan', 'thu_tu'],
    orderBy: 'id DESC',
  },
  am_thanh_tts: {
    pk: 'id',
    cols: ['ma_key', 'van_ban_goc', 'ngon_ngu', 'giong_doc', 'duong_dan', 'dinh_dang', 'kich_thuoc', 'thoi_luong_giay', 'tao_bang', 'ngay_tao'],
    autoTs: ['ngay_tao'],
    orderBy: 'id DESC',
  },
  bai_chinh_ta_hs: {
    pk: 'id',
    cols: ['lop_id', 'tuan_so', 'tieu_de', 'de_bai_goc', 'file_audio_mau', 'huong_dan', 'thu_tu'],
    orderBy: 'id DESC',
  },
  bai_doc: {
    pk: 'id',
    cols: ['lop_id', 'chu_de_id', 'tuan_so', 'bai_so', 'ten_bai', 'hinh_anh_bai', 'tac_gia', 'noi_dung_day_du', 'thu_tu'],
    orderBy: 'id DESC',
  },
  bai_hoc_lop1_phan1: {
    pk: 'id',
    cols: ['tuan_id', 'ten_bai_hoc', 'hinh_anh_bai', 'thu_tu'],
    orderBy: 'id DESC',
  },
  bai_hoc_nn: {
    pk: 'id',
    cols: ['loai_phan', 'ma_bai', 'bo_bai', 'so_bai', 'ten_bai_vn', 'ten_bai_en', 'mo_ta_vn', 'mo_ta_en', 'cap_do', 'thu_tu', 'trang_thai', 'roadmap_x', 'roadmap_y'],
    orderBy: 'id DESC',
  },
  bai_luyen_viet: {
    pk: 'id',
    cols: ['lop_id', 'tuan_so', 'ten_bai', 'mo_ta', 'thu_tu'],
    orderBy: 'id DESC',
  },
  bai_tap_ky_nang: {
    pk: 'id',
    cols: ['bai_hoc_id', 'ky_nang_id', 'tu_tv', 'goi_y', 'am_thanh', 'hinh_anh', 'thu_tu'],
    orderBy: 'id DESC',
  },
  baihoc_chude_phan3: {
    pk: 'id',
    cols: ['bai_hoc_id', 'loai_phan', 'ky_nang_id', 'tieu_de_vn', 'tieu_de_en', 'noi_dung_chinh', 'noi_dung_phu', 'bai_kiem_tra', 'am_thanh_mau', 'thu_tu', 'trang_thai'],
    json: ['noi_dung_chinh', 'noi_dung_phu', 'bai_kiem_tra'],
    orderBy: 'id DESC',
  },
  baihoc_phatam_phan2: {
    pk: 'id',
    cols: ['bai_hoc_id', 'loai_phan', 'ky_nang_id', 'tieu_de_vn', 'tieu_de_en', 'noi_dung_chinh', 'noi_dung_phu', 'bai_kiem_tra', 'am_thanh_mau', 'thu_tu', 'trang_thai'],
    json: ['noi_dung_chinh', 'noi_dung_phu', 'bai_kiem_tra'],
    orderBy: 'id DESC',
  },
  cau_hoi_bai_doc: {
    pk: 'id',
    cols: ['bai_doc_id', 'so_cau', 'noi_dung_cau', 'dap_an', 'am_thanh_cau', 'am_thanh_dap', 'ma_key_cau', 'ma_key_dap'],
    orderBy: 'id DESC',
  },
  cau_hoi_nn: {
    pk: 'id',
    cols: ['bai_hoc_id', 'dang_bai', 'phan_loai_phu', 'de_bai', 'chu_thich', 'du_lieu_phuong_an', 'dap_an_chuan', 'am_thanh', 'hinh_anh', 'hien_thi', 'thu_tu', 'created_at'],
    json: ['du_lieu_phuong_an'],
    notNullJson: ['du_lieu_phuong_an'],
    autoTs: ['created_at'],
    orderBy: 'id DESC',
  },
  chu_am_van: {
    pk: 'id',
    cols: ['bai_hoc_id', 'noi_dung', 'cach_doc', 'cach_doc_danh_van', 'kieu_hien_thi', 'hinh_minh_hoa', 'la_chu_cai', 'thanh_dieu', 'thu_tu'],
    orderBy: 'id DESC',
  },
  chu_de: {
    pk: 'id',
    cols: ['lop_id', 'so_chu_de', 'ten_chu_de', 'hinh_anh', 'thu_tu'],
    orderBy: 'id DESC',
  },
  chu_luyen_viet: {
    pk: 'id',
    cols: ['bai_luyen_id', 'ma_key', 'nhan_hien_thi', 'duong_dan_video', 'thu_tu'],
    orderBy: 'id DESC',
  },
  chuong_trinh: {
    pk: 'id_chuong_trinh',
    cols: ['ten_chuong_trinh', 'doi_tuong', 'lop', 'mo_ta', 'anh_bia', 'thu_tu', 'trang_thai'],
    orderBy: 'id_chuong_trinh DESC',
  },
  doan_van: {
    pk: 'id',
    cols: ['bai_doc_id', 'so_doan', 'noi_dung', 'ghi_chu'],
    orderBy: 'id DESC',
  },
  ket_qua_chinh_ta: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'bai_tap_id', 'dap_an_nguoi_dung', 'dung_sai', 'ngay_lam'],
    autoTs: ['ngay_lam'],
    orderBy: 'id DESC',
  },
  ket_qua_chinh_ta_hs: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'bai_chinh_ta_id', 'lop_id', 'van_ban_ocr', 'duong_dan_anh_goc', 'duong_dan_anh_khoanh_loi', 'tong_tu_sai', 'chi_tiet_loi', 'diem_so', 'ngay_nop'],
    json: ['chi_tiet_loi'],
    autoTs: ['ngay_nop'],
    orderBy: 'id DESC',
  },
  khao_sat_nguoi_nuoc_ngoai: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'do_tuoi', 'ngon_ngu_me', 'ngon_ngu_khac', 'trinh_do_tv', 'ly_do_hoc', 'muc_tieu', 'thoi_gian_luyen', 'phong_cach_hoc', 'ngay_khao_sat'],
    autoTs: ['ngay_khao_sat'],
    orderBy: 'id DESC',
  },
  ky_nang: {
    pk: 'id_ky_nang',
    cols: ['ma_ky_nang', 'ten_ky_nang', 'mo_ta', 'icon', 'lop', 'url_link'],
    orderBy: 'id_ky_nang DESC',
  },
  ky_nang_nn: {
    pk: 'id',
    cols: ['parent_id', 'ky_hieu', 'ma_ky_nang', 'ten_ky_nang_vn', 'ten_ky_nang_en', 'icon', 'thu_tu', 'trang_thai'],
    orderBy: 'id DESC',
  },
  lop_hoc: {
    pk: 'id',
    cols: ['ten_lop'],
    orderBy: 'id DESC',
  },
  mau_nhan_dien: {
    pk: 'id',
    cols: ['loai_mau', 'ten_tv', 'vung_mien_id', 'ten_en', 'tu_khoa_nhan', 'am_thanh_tv', 'am_thanh_en', 'hinh_anh_chuan', 'dung_cho_lop', 'chu_am_id'],
    orderBy: 'id DESC',
  },
  nguoi_dung: {
    pk: 'id_nguoi_dung',
    cols: ['ten_dangnhap', 'mat_khau', 'email', 'ho_ten', 'so_dien_thoai', 'anh_dai_dien', 'vung_mien', 'nguon_dang_nhap', 'social_id', 'trang_thai', 'ngay_tao', 'ngay_cap_nhat'],
    autoTs: ['ngay_tao', 'ngay_cap_nhat'],
    orderBy: 'id_nguoi_dung DESC',
  },
  nguoi_dung_vai_tro: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'vai_tro_id', 'ngay_chon'],
    autoTs: ['ngay_chon'],
    orderBy: 'id DESC',
  },
  nhan_dien_hinh_anh: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'loai_doi_tuong', 'duong_dan_anh', 'doi_tuong_nhan', 'ten_tv', 'ten_en', 'do_tin_cay', 'am_thanh_tv', 'am_thanh_en', 'chu_viet_tv', 'hinh_anh_minh_hoa', 'trang_thai', 'ngay_tao'],
    autoTs: ['ngay_tao'],
    orderBy: 'id DESC',
  },
  phan_bai_nn: {
    pk: 'id',
    cols: ['bai_hoc_id', 'so_phan', 'ten_phan_vn', 'ten_phan_en', 'noi_dung'],
    orderBy: 'id DESC',
  },
  phan_hoc: {
    pk: 'id',
    cols: ['lop_id', 'so_phan', 'ten_phan', 'mo_ta'],
    orderBy: 'id DESC',
  },
  phien_dang_nhap: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'token', 'thiet_bi', 'he_dieu_hanh', 'dia_chi_ip', 'ngay_tao', 'ngay_het_han', 'con_hoat_dong'],
    autoTs: ['ngay_tao'],
    orderBy: 'id DESC',
  },
  tien_trinh_hoc_sinh: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'lop_id', 'loai_bai', 'bai_doc_id', 'bai_lop1_p1_id', 'bai_luyen_id', 'trang_thai', 'che_do_hoc', 'ngay_cap_nhat'],
    autoTs: ['ngay_cap_nhat'],
    orderBy: 'id DESC',
  },
  tien_trinh_nguoi_nuoc_ngoai: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'bai_hoc_id', 'ky_nang_id', 'trang_thai', 'diem_so', 'so_lan_luyen', 'ngay_bat_dau', 'ngay_hoan_thanh'],
    orderBy: 'id DESC',
  },
  tu_kho: {
    pk: 'id',
    cols: ['bai_doc_id', 'tu', 'vung_mien_id', 'giai_thich', 'am_thanh', 'ma_key', 'thu_tu'],
    orderBy: 'id DESC',
  },
  tu_vung: {
    pk: 'id',
    cols: ['bai_hoc_id', 'tu_tv', 'vung_mien_id', 'loai_tu', 'nghia_en', 'am_thanh', 'hinh_anh', 'vi_du', 'thu_tu'],
    orderBy: 'id DESC',
  },
  tu_vung_vung_mien: {
    pk: 'id',
    cols: ['danh_muc', 'tu_mien_bac', 'tu_mien_trung', 'tu_mien_nam', 'tu_dong_nghia_khac', 'ghi_chu_ngu_canh'],
    orderBy: 'id DESC',
  },
  tuan_hoc_lop1: {
    pk: 'so_tuan',
    cols: ['id', 'ten_tuan', 'hinh_anh', 'thu_tu'],
    orderBy: 'so_tuan DESC',
  },
  vai_tro: {
    pk: 'id',
    cols: ['ma', 'ten_vn', 'ten_en', 'icon'],
    orderBy: 'id DESC',
  },
  yeu_cau_ocr: {
    pk: 'id',
    cols: ['nguoi_dung_id', 'loai_doi_tuong', 'duong_dan_anh', 'ten_file_goc', 'kich_thuoc_anh', 'van_ban_nhan', 'do_chinh_xac', 'ngon_ngu_nhan', 'am_thanh_tts', 'trang_thai', 'thong_bao_loi', 'ngay_tao', 'ngay_hoan_thanh'],
    autoTs: ['ngay_tao'],
    orderBy: 'id DESC',
  },
};

function sanitizeSqlValue(col, rawVal, cfg) {
  // Mã hoá mật khẩu trước khi lưu
  if (col === 'mat_khau' && cfg.pk === 'id_nguoi_dung') {
    return hashPassword(rawVal);
  }
  const isJsonCol = (cfg.json || []).includes(col);
  const isNotNullJson = (cfg.notNullJson || []).includes(col);

  if (isJsonCol) {
    if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') {
      return isNotNullJson ? '{}' : null;
    }
    if (typeof rawVal === 'object') {
      return JSON.stringify(rawVal);
    }
    const trimmed = String(rawVal).trim();
    try {
      const parsed = JSON.parse(trimmed);
      return JSON.stringify(parsed);
    } catch {
      return JSON.stringify({ noi_dung: trimmed });
    }
  }

  if (rawVal === undefined || rawVal === null || rawVal === '') {
    return null;
  }

  // Chuẩn hóa chuỗi ISO datetime (2026-11-06T16:26:57.000Z) sang chuẩn MySQL DATETIME
  if (typeof rawVal === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(rawVal)) {
    const dt = new Date(rawVal);
    if (!Number.isNaN(dt.getTime())) {
      const pad = (n) => String(n).padStart(2, '0');
      return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
    }
  }

  return rawVal;
}

function normalizeRowJson(row, cfg) {
  if (!row || !cfg.json) return row;
  const copy = { ...row };
  cfg.json.forEach((col) => {
    if (typeof copy[col] === 'string') {
      try {
        copy[col] = JSON.parse(copy[col]);
      } catch {
        // giữ nguyên nếu không parse được
      }
    }
  });
  return copy;
}

// GET danh sách bản ghi của bảng SQL (hỗ trợ filter theo query params)
app.get('/api/sql/:table', (req, res) => {
  const table = req.params.table;
  const cfg = SQL_TABLES_CONFIG[table];
  if (!cfg) {
    return res.status(404).json({ error: `Bảng '${table}' không tồn tại trong cấu hình hệ thống` });
  }

  const allowedFilterCols = [cfg.pk, ...cfg.cols];
  const conditions = [];
  const params = [];

  Object.keys(req.query).forEach((k) => {
    if (allowedFilterCols.includes(k) && req.query[k] !== '' && req.query[k] !== undefined) {
      conditions.push(`\`${k}\` = ?`);
      params.push(req.query[k]);
    }
  });

  let sql = `SELECT * FROM \`${table}\``;
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`;
  }
  if (cfg.orderBy) {
    sql += ` ORDER BY ${cfg.orderBy}`;
  }

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error(`Lỗi GET /api/sql/${table}:`, err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json((results || []).map((r) => normalizeRowJson(r, cfg)));
  });
});

// GET chi tiết 1 bản ghi theo khóa chính
app.get('/api/sql/:table/:id', (req, res) => {
  const table = req.params.table;
  const cfg = SQL_TABLES_CONFIG[table];
  if (!cfg) {
    return res.status(404).json({ error: `Bảng '${table}' không tồn tại` });
  }

  const sql = `SELECT * FROM \`${table}\` WHERE \`${cfg.pk}\` = ? LIMIT 1`;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results || results.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy bản ghi' });
    }
    res.json(normalizeRowJson(results[0], cfg));
  });
});

// POST thêm mới bản ghi vào bảng SQL
app.post('/api/sql/:table', (req, res) => {
  const table = req.params.table;
  const cfg = SQL_TABLES_CONFIG[table];
  if (!cfg) {
    return res.status(404).json({ error: `Bảng '${table}' không tồn tại` });
  }

  const insertCols = [];
  const insertVals = [];

  // Nếu người dùng truyền rõ khóa chính (tùy chọn)
  if (req.body[cfg.pk] !== undefined && req.body[cfg.pk] !== null && req.body[cfg.pk] !== '') {
    insertCols.push(`\`${cfg.pk}\``);
    insertVals.push(req.body[cfg.pk]);
  }

  cfg.cols.forEach((col) => {
    const isAutoTs = (cfg.autoTs || []).includes(col);
    const raw = req.body[col];
    // Bỏ qua cột auto-timestamp nếu để trống để MySQL tự gán CURRENT_TIMESTAMP
    if (isAutoTs && (raw === undefined || raw === null || raw === '')) {
      return;
    }
    // Bỏ qua cột không gửi lên (để MySQL dùng DEFAULT của bảng) trừ cột JSON NOT NULL
    if (raw === undefined && !(cfg.notNullJson || []).includes(col)) {
      return;
    }
    const sanitized = sanitizeSqlValue(col, raw, cfg);
    if (sanitized === null && !(cfg.notNullJson || []).includes(col) && raw === undefined) {
      return;
    }
    insertCols.push(`\`${col}\``);
    insertVals.push(sanitized);
  });

  if (insertCols.length === 0) {
    return res.status(400).json({ error: 'Không có dữ liệu hợp lệ để thêm mới' });
  }

  const placeholders = insertCols.map(() => '?').join(', ');
  const sql = `INSERT INTO \`${table}\` (${insertCols.join(', ')}) VALUES (${placeholders})`;

  db.query(sql, insertVals, (err, result) => {
    if (err) {
      console.error(`Lỗi POST /api/sql/${table}:`, err.message);
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({
      message: 'Thêm mới thành công!',
      id: req.body[cfg.pk] || result.insertId,
    });
  });
});

// PUT cập nhật bản ghi theo khóa chính
app.put('/api/sql/:table/:id', (req, res) => {
  const table = req.params.table;
  const cfg = SQL_TABLES_CONFIG[table];
  if (!cfg) {
    return res.status(404).json({ error: `Bảng '${table}' không tồn tại` });
  }

  const setClauses = [];
  const params = [];

  cfg.cols.forEach((col) => {
    if (Object.prototype.hasOwnProperty.call(req.body, col)) {
      // Để trống mật khẩu khi sửa = giữ nguyên mật khẩu cũ
      if (col === 'mat_khau' && cfg.pk === 'id_nguoi_dung' && (req.body[col] === '' || req.body[col] === null)) {
        return;
      }
      const isAutoTs = (cfg.autoTs || []).includes(col);
      if (isAutoTs && (req.body[col] === '' || req.body[col] === null)) {
        return;
      }
      setClauses.push(`\`${col}\` = ?`);
      params.push(sanitizeSqlValue(col, req.body[col], cfg));
    }
  });

  if (setClauses.length === 0) {
    return res.status(400).json({ error: 'Không có trường dữ liệu nào để cập nhật' });
  }

  params.push(req.params.id);
  const sql = `UPDATE \`${table}\` SET ${setClauses.join(', ')} WHERE \`${cfg.pk}\` = ?`;

  db.query(sql, params, (err, result) => {
    if (err) {
      console.error(`Lỗi PUT /api/sql/${table}/${req.params.id}:`, err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Cập nhật thành công!', affectedRows: result.affectedRows });
  });
});

// DELETE xóa bản ghi theo khóa chính
app.delete('/api/sql/:table/:id', (req, res) => {
  const table = req.params.table;
  const cfg = SQL_TABLES_CONFIG[table];
  if (!cfg) {
    return res.status(404).json({ error: `Bảng '${table}' không tồn tại` });
  }

  const sql = `DELETE FROM \`${table}\` WHERE \`${cfg.pk}\` = ?`;
  db.query(sql, [req.params.id], (err, result) => {
    if (err) {
      console.error(`Lỗi DELETE /api/sql/${table}/${req.params.id}:`, err.message);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Xóa bản ghi thành công!', affectedRows: result.affectedRows });
  });
});

// ============================================================
// Khởi chạy server tại cổng 5000
const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server backend đang chạy tại http://localhost:${PORT}`);
});