// backend/server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Cấu hình thông tin tài khoản MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'luyenviet_chinhta_vn_1thang10',
});

// 2. Kiểm tra kết nối Database
db.connect((err) => {
  if (err) {
    console.error('Lỗi kết nối MySQL:', err.message);
    return;
  }
  console.log('Đã kết nối MySQL thành công!');
});

// 3. API kiểm tra server hoạt động
app.get('/api/status', (req, res) => {
  res.json({ message: 'Backend đang hoạt động tốt!' });
});

// 4. API đăng nhập
app.post('/api/login', (req, res) => {
  const ten_dangnhap = req.body.ten_dangnhap || req.body.username;
  const mat_khau = req.body.mat_khau || req.body.password;

  const sql = 'SELECT * FROM nguoi_dung WHERE ten_dangnhap = ? AND mat_khau = ?';

  db.query(sql, [ten_dangnhap, mat_khau], (err, results) => {
    if (err) {
      console.error('Lỗi SQL chi tiết:', err);
      return res.status(500).json({ message: err.message || 'Lỗi truy vấn server' });
    }

    if (results.length > 0) {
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
    ? [id_nguoi_dung, ten_dangnhap, email, mat_khau, ho_ten, trang_thai, createdDate, updatedDate]
    : [ten_dangnhap, email, mat_khau, ho_ten, trang_thai, createdDate, updatedDate];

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
    updateParams.splice(2, 0, mat_khau);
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

// 5. API lấy danh sách vai trò
app.get('/api/roles', (req, res) => {
  const sql = 'SELECT id, ma, ten_vn, ten_en, icon FROM vai_tro';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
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
  sql += ' ORDER BY lop_id, thu_tu ASC';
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
  sql += ' ORDER BY so_doan ASC';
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
  sql += ' ORDER BY thu_tu ASC';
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
  sql += ' ORDER BY so_cau ASC';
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
//Bảng tuần học lớp 1
// ── GET Danh sách ──────────────────────────────────────────────────────────
app.get('/api/tuan-hoc-lop-1', (req, res) => {
  const sql = 'SELECT id, ten_tuan, thu_tu, so_tuan, hinh_anh FROM tuan_hoc_lop1 ORDER BY thu_tu ASC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ── GET Chi tiết ───────────────────────────────────────────────────────────
app.get('/api/tuan-hoc-lop-1/:id', (req, res) => {
  const sql = 'SELECT id, ten_tuan, thu_tu, so_tuan, hinh_anh FROM tuan_hoc_lop1 WHERE id = ?';
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy tuần học' });
    res.json(results[0]);
  });
});

// ── POST Thêm mới (hỗ trợ cả JSON lẫn Upload file) ─────────────────────────
app.post('/api/tuan-hoc-lop-1', upload.single('hinh_anh'), (req, res) => {
  const { so_tuan, ten_tuan, thu_tu } = req.body;
  
  // Nếu có upload file mới thì lấy đường dẫn /uploads/..., ngược lại lấy URL chuỗi từ body (nếu có)
  const hinh_anh = req.file ? `/uploads/${req.file.filename}` : (req.body.hinh_anh || null);

  const sql = `INSERT INTO tuan_hoc_lop1 (so_tuan, ten_tuan, hinh_anh, thu_tu) VALUES (?, ?, ?, ?)`;
  db.query(sql, [Number(so_tuan), ten_tuan, hinh_anh, Number(thu_tu) || 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm tuần học thành công!', id: result.insertId, hinh_anh });
  });
});

// ── PUT Cập nhật ───────────────────────────────────────────────────────────
app.put('/api/tuan-hoc-lop-1/:id', upload.single('hinh_anh'), (req, res) => {
  const { so_tuan, ten_tuan, thu_tu } = req.body;

  // Nếu người dùng chọn ảnh mới -> lưu đường dẫn file mới. Nếu không chọn -> giữ nguyên ảnh cũ được gửi lên
  let sql, params;
  if (req.file) {
    const hinh_anh = `/uploads/${req.file.filename}`;
    sql = `UPDATE tuan_hoc_lop1 SET so_tuan=?, ten_tuan=?, hinh_anh=?, thu_tu=? WHERE id = ?`;
    params = [Number(so_tuan), ten_tuan, hinh_anh, Number(thu_tu) || 1, req.params.id];
  } else {
    // Không có file mới, chỉ update các trường text (và hinh_anh cũ nếu có gửi)
    sql = `UPDATE tuan_hoc_lop1 SET so_tuan=?, ten_tuan=?, hinh_anh=COALESCE(?, hinh_anh), thu_tu=? WHERE id = ?`;
    params = [Number(so_tuan), ten_tuan, req.body.hinh_anh || null, Number(thu_tu) || 1, req.params.id];
  }

  db.query(sql, params, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật tuần học thành công!' });
  });
});

// ── DELETE Xóa ─────────────────────────────────────────────────────────────
app.delete('/api/tuan-hoc-lop-1/:id', (req, res) => {
  db.query('DELETE FROM tuan_hoc_lop1 WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa tuần học thành công!' });
  });
});

// Cũng giống tuần học lớp 1  h file bai hoc lớp 1

// ── GET Danh sách ──────────────────────────────────────────────────────────
app.get('/api/baihoc-lop1', (req, res) => {
  const sql = 'SELECT id, tuan_id,ten_bai_hoc,hinh_anh_bai,thu_tu FROM bai_hoc_lop1_phan1 ORDER BY thu_tu ASC';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ── GET Chi tiết ───────────────────────────────────────────────────────────
app.get('/api/baihoc-lop1/:id', (req, res) => {
  const sql = 'SELECT id, tuan_id,ten_bai_hoc,hinh_anh_bai,thu_tu FROM bai_hoc_lop1_phan1 WHERE id = ?';
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ message: 'Không tìm thấy tuần học' });
    res.json(results[0]);
  });
});

// ── POST Thêm mới (hỗ trợ cả JSON lẫn Upload file) ─────────────────────────
app.post('/api/baihoc-lop1', upload.single('hinh_anh_bai'), (req, res) => {
  const { tuan_id, ten_bai_hoc, thu_tu } = req.body;
  
  // Nếu có upload file mới thì lấy đường dẫn /uploads/..., ngược lại lấy URL chuỗi từ body (nếu có)
  const hinh_anh_bai = req.file ? `/uploads/${req.file.filename}` : (req.body.hinh_anh_bai || null);

  const sql = `INSERT INTO bai_hoc_lop1_phan1 (tuan_id, ten_bai_hoc, hinh_anh_bai, thu_tu) VALUES (?, ?, ?, ?)`;
  db.query(sql, [Number(tuan_id), ten_bai_hoc, hinh_anh_bai, Number(thu_tu) || 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: 'Thêm tuần học thành công!', id: result.insertId, hinh_anh_bai });
  });
});

// ── PUT Cập nhật ───────────────────────────────────────────────────────────
app.put('/api/baihoc-lop1/:id', upload.single('hinh_anh_bai'), (req, res) => {
  const { tuan_id, ten_bai_hoc, thu_tu } = req.body;

  // Nếu người dùng chọn ảnh mới -> lưu đường dẫn file mới. Nếu không chọn -> giữ nguyên ảnh cũ được gửi lên
  let sql, params;
  if (req.file) {
    const hinh_anh_bai = `/uploads/${req.file.filename}`;
    sql = `UPDATE bai_hoc_lop1_phan1 SET tuan_id=?, ten_bai_hoc=?, hinh_anh_bai=?, thu_tu=? WHERE id = ?`;
    params = [Number(tuan_id), ten_bai_hoc, hinh_anh_bai, Number(thu_tu) || 1, req.params.id];
  } else {
    // Không có file mới, chỉ update các trường text (và hinh_anh cũ nếu có gửi)
    sql = `UPDATE bai_hoc_lop1_phan1 SET tuan_id=?, ten_bai_hoc=?, hinh_anh_bai=COALESCE(?, hinh_anh_bai), thu_tu=? WHERE id = ?`;
    params = [Number(tuan_id), ten_bai_hoc, req.body.hinh_anh_bai || null, Number(thu_tu) || 1, req.params.id];
  }

  db.query(sql, params, (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật tuần học thành công!' });
  });
});

// ── DELETE Xóa ─────────────────────────────────────────────────────────────
app.delete('/api/baihoc-lop1/:id', (req, res) => {
  db.query('DELETE FROM bai_hoc_lop1_phan1 WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa tuần học thành công!' });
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
    ORDER BY c.thu_tu ASC, a.thu_tu ASC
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
  sql += ' ORDER BY thu_tu ASC, id ASC';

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

  const sql = `
    UPDATE bai_hoc_nn SET 
      loai_phan = COALESCE(?, loai_phan),
      ma_bai = COALESCE(?, ma_bai),
      bo_bai = COALESCE(?, bo_bai),
      so_bai = COALESCE(?, so_bai),
      ten_bai_vn = COALESCE(?, ten_bai_vn),
      ten_bai_en = COALESCE(?, ten_bai_en),
      mo_ta_vn = ?,
      mo_ta_en = ?,
      cap_do = COALESCE(?, cap_do),
      thu_tu = COALESCE(?, thu_tu),
      trang_thai = COALESCE(?, trang_thai),
      roadmap_x = COALESCE(?, roadmap_x),
      roadmap_y = COALESCE(?, roadmap_y)
    WHERE id = ?
  `;

  const params = [
    loai_phan,
    ma_bai,
    bo_bai !== undefined ? Number(bo_bai) : null,
    so_bai !== undefined ? Number(so_bai) : null,
    ten_bai_vn,
    ten_bai_en,
    mo_ta_vn,
    mo_ta_en,
    cap_do,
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
  sql += ' ORDER BY p.bai_hoc_id ASC, p.so_phan ASC, p.id ASC';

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
  const sql = `
    UPDATE phan_bai_nn SET
      so_phan = COALESCE(?, so_phan),
      ten_phan_vn = COALESCE(?, ten_phan_vn),
      ten_phan_en = COALESCE(?, ten_phan_en),
      noi_dung = COALESCE(?, noi_dung)
    WHERE id = ?
  `;
  db.query(sql, [so_phan, ten_phan_vn, ten_phan_en, noi_dung, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Cập nhật phần bài thành công!' });
  });
});

app.delete('/api/phan-bai-nn/:id', (req, res) => {
  db.query('DELETE FROM phan_bai_nn WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Xóa phần bài thành công!' });
  });
});

// 3. KY_NANG (Danh sách kỹ năng)
app.get('/api/ky-nang-nn', (req, res) => {
  db.query('SELECT * FROM ky_nang ORDER BY id_ky_nang ASC', (err, results) => {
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
  sql += ' ORDER BY b.thu_tu ASC, b.id ASC';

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
  let am_thanh = req.body.am_thanh;
  let hinh_anh = req.body.hinh_anh;
  if (req.files && req.files['am_thanh']) am_thanh = `/uploads/${req.files['am_thanh'][0].filename}`;
  if (req.files && req.files['hinh_anh']) hinh_anh = `/uploads/${req.files['hinh_anh'][0].filename}`;

  const sql = `
    UPDATE bai_tap_ky_nang SET
      bai_hoc_id = COALESCE(?, bai_hoc_id),
      ky_nang_id = COALESCE(?, ky_nang_id),
      tu_tv = COALESCE(?, tu_tv),
      goi_y = ?,
      am_thanh = COALESCE(?, am_thanh),
      hinh_anh = COALESCE(?, hinh_anh),
      thu_tu = COALESCE(?, thu_tu)
    WHERE id = ?
  `;
  db.query(
    sql,
    [bai_hoc_id, ky_nang_id, tu_tv, goi_y, am_thanh, hinh_anh, thu_tu, req.params.id],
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
  sql += ' ORDER BY thu_tu ASC, id ASC';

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
  let am_thanh = req.body.am_thanh;
  let hinh_anh = req.body.hinh_anh;
  if (req.files && req.files['am_thanh']) am_thanh = `/uploads/${req.files['am_thanh'][0].filename}`;
  if (req.files && req.files['hinh_anh']) hinh_anh = `/uploads/${req.files['hinh_anh'][0].filename}`;

  const sql = `
    UPDATE tu_vung SET
      bai_hoc_id = COALESCE(?, bai_hoc_id),
      tu_tv = COALESCE(?, tu_tv),
      loai_tu = COALESCE(?, loai_tu),
      nghia_en = COALESCE(?, nghia_en),
      am_thanh = COALESCE(?, am_thanh),
      hinh_anh = COALESCE(?, hinh_anh),
      vi_du = ?,
      thu_tu = COALESCE(?, thu_tu)
    WHERE id = ?
  `;
  db.query(
    sql,
    [bai_hoc_id, tu_tv, loai_tu, nghia_en, am_thanh, hinh_anh, vi_du, thu_tu, req.params.id],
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
  sql += ' ORDER BY thu_tu ASC, id ASC';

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

  let am_thanh = req.body.am_thanh;
  let hinh_anh = req.body.hinh_anh;
  if (req.files && req.files['am_thanh']) am_thanh = `/uploads/${req.files['am_thanh'][0].filename}`;
  if (req.files && req.files['hinh_anh']) hinh_anh = `/uploads/${req.files['hinh_anh'][0].filename}`;

  let optionsJson = du_lieu_phuong_an;
  if (typeof optionsJson === 'string') {
    try {
      optionsJson = JSON.parse(optionsJson);
    } catch {
      optionsJson = null;
    }
  }

  const sql = `
    UPDATE cau_hoi_nn SET
      bai_hoc_id = COALESCE(?, bai_hoc_id),
      dang_bai = COALESCE(?, dang_bai),
      phan_loai_phu = ?,
      de_bai = COALESCE(?, de_bai),
      chu_thich = ?,
      du_lieu_phuong_an = COALESCE(?, du_lieu_phuong_an),
      dap_an_chuan = COALESCE(?, dap_an_chuan),
      am_thanh = COALESCE(?, am_thanh),
      hinh_anh = COALESCE(?, hinh_anh),
      hien_thi = COALESCE(?, hien_thi),
      thu_tu = COALESCE(?, thu_tu)
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      bai_hoc_id,
      dang_bai,
      phan_loai_phu,
      de_bai,
      chu_thich,
      optionsJson ? JSON.stringify(optionsJson) : null,
      dap_an_chuan,
      am_thanh,
      hinh_anh,
      hien_thi,
      thu_tu,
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









// ============================================================
// Khởi chạy server tại cổng 5000
const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server backend đang chạy tại http://localhost:${PORT}`);
});