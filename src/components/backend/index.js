const express = require('express'); 
const cors = require('cors');
const pool = require('./db');
const path = require('path');
const multer = require('multer');
<<<<<<< HEAD
const fs = require('fs');

=======
>>>>>>> 6747a67d1f10c72341c0395d613eb687c7678e80
const app = express();

app.use(cors());
app.use(express.json());
<<<<<<< HEAD

// Создаём папку uploads
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Настройка Multer (безопасная загрузка)
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `product-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Разрешены только изображения (jpg, png, webp, gif)'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 МБ
  fileFilter: fileFilter
});

// Статическая раздача загруженных файлов
app.use('/uploads', express.static(uploadDir));

// ==================== ТОВАРЫ ====================

// Получить все товары
app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, short_description, image_url, category_id FROM products ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить один товар (карточка)
app.get('/api/card/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT 
        p.id, p.name, p.image_url, p.category_id,
        d.full_title, d.sub_title, d.description, 
        d.features, d.composition, d.feeding_recommendations, d.target_audience
      FROM products p
      LEFT JOIN product_details d ON p.id = d.product_id
      WHERE p.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// **Безопасное добавление товара с фото**
// Добавление товара с фото
// === БЕЗОПАСНОЕ ДОБАВЛЕНИЕ ТОВАРА ===
app.post('/api/products', upload.single('image'), async (req, res) => {
  console.log('🚀 [UPLOAD] Запрос получен');
  console.log('Body:', req.body);
  console.log('File:', req.file);

  try {
    // 1. Проверка файла
    if (!req.file) {
      console.log('❌ Нет файла');
      return res.status(400).json({ error: 'Изображение обязательно' });
    }

    // 2. Проверка названия
    const { name, short_description = '', description = '', category_id = 1 } = req.body;
    if (!name || name.trim() === '') {
      console.log('❌ Пустое название');
      return res.status(400).json({ error: 'Название товара обязательно' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    console.log('✅ Файл сохранён:', imageUrl);

    // 3. Добавляем товар
    console.log('📝 Вставка в products...');
    const productRes = await pool.query(
      `INSERT INTO products (name, short_description, image_url, category_id) 
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [name.trim(), short_description.trim(), imageUrl, parseInt(category_id)]
    );

    const productId = productRes.rows[0].id;
    console.log('✅ Товар создан, ID =', productId);

    // 4. Добавляем детали
    console.log('📝 Вставка в product_details...');
    await pool.query(
      `INSERT INTO product_details (product_id, description) VALUES ($1, $2)`,
      [productId, description.trim()]
    );

    console.log('🎉 Товар полностью добавлен!');
    res.json({ success: true, message: 'Товар добавлен', imageUrl });

  } catch (err) {
    console.error('🔥 КРИТИЧЕСКАЯ ОШИБКА:', err.message);
    console.error('Stack trace:', err.stack);
    
    res.status(500).json({ 
      error: 'Ошибка сервера при добавлении товара',
      details: err.message 
    });
  }
});

// ==================== АВТОРИЗАЦИЯ ====================

app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, is_admin',
      [email, password]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: "Email уже занят" });
=======
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
express.static('uploads')
// Товары
app.get('/api/products', async (req, res) => {
    try {
        const allProducts = await pool.query(
            'SELECT id, name, short_description, image_url, category_id FROM products ORDER BY id ASC'
        );
        res.json(allProducts.rows);
    } catch (err) {
        console.error('Ошибка в GET /api/products:', err.message);
        res.status(500).json({ error: 'Ошибка сервера при получении списка товаров' });
    }
});


app.get('/api/card/:id', async (req, res) => {
    try {
        const { id } = req.params;
        

        const query = `
            SELECT 
                p.id, 
                p.name, 
                p.image_url,
                d.full_title, 
                d.sub_title, 
                d.description, 
                d.features, 
                d.composition, 
                d.feeding_recommendations, 
                d.target_audience
            FROM products p
            INNER JOIN product_details d ON p.id = d.product_id
            WHERE p.id = $1
            `
        ;

        const product = await pool.query(query, [id]);

        if (product.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }

        res.json(product.rows[0]);
    } catch (err) {
        console.error('Ошибка в GET /api/products/:id:', err.message);
        res.status(500).json({ error: 'Ошибка сервера при получении данных товара' });
    }
});

// Авторизация
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const newUser = await pool.query(
      'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *',
      [email, password]
    );
    res.json(newUser.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Email уже занят" });
>>>>>>> 6747a67d1f10c72341c0395d613eb687c7678e80
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
<<<<<<< HEAD
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (result.rows.length === 0 || result.rows[0].password !== password) {
      return res.status(401).json({ error: "Неверный email или пароль" });
    }

    const user = result.rows[0];
    res.json({ 
      id: user.id, 
      email: user.email, 
      isAdmin: user.is_admin 
    });
  } catch (err) {
    res.status(500).json({ error: "Ошибка сервера" });
  }
});

// ==================== ПОЛЬЗОВАТЕЛИ ====================

app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email, is_admin FROM users ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
=======
    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (user.rows.length === 0 || user.rows[0].password !== password) {
      return res.status(401).json({ error: "Неверный логин или пароль" });
    }

    res.json({ 
      id: user.rows[0].id, 
      email: user.rows[0].email, 
      isAdmin: user.rows[0].is_admin 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
})
app.post('/api/products', async (req, res) => {
  try {
    const { name, category_id, short_description, image_url, full_title, sub_title, description, composition, feeding } = req.body;
    

    const product = await pool.query(
      'INSERT INTO products (name, category_id, short_description, image_url) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, category_id, short_description, image_url]
    );

    const productId = product.rows[0].id;


    await pool.query(
      'INSERT INTO product_details (product_id, full_title, sub_title, description, composition, feeding_recommendations) VALUES ($1, $2, $3, $4, $5, $6)',
      [productId, full_title, sub_title, description, composition, feeding]
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  app.use('/uploads', express.static('uploads'));

});
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

// Добавление товара (с фото)
app.post('/api/products', upload.single('image'), async (req, res) => {
  try {
    const { name, category_id, short_description, full_title, description, composition } = req.body;
    const imageUrl = `/uploads/${req.file.filename}`;
    
    const product = await pool.query(
      'INSERT INTO products (name, category_id, short_description, image_url) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, category_id, short_description, imageUrl]
    );

    await pool.query(
      'INSERT INTO product_details (product_id, full_title, description, composition) VALUES ($1, $2, $3, $4)',
      [product.rows[0].id, full_title, description, composition]
    );
    res.json({ success: true });
  } catch (err) { res.status(500).json(err.message); }
});

app.get('/api/users', async (req, res) => {
  try {

    const result = await pool.query('SELECT id, email, is_admin FROM users ORDER BY id DESC');
    
    res.status(200).json(result.rows); 
  } catch (err) {
    console.error("Ошибка при получении юзеров:", err.message);
>>>>>>> 6747a67d1f10c72341c0395d613eb687c7678e80
    res.status(500).json({ error: "Ошибка базы данных" });
  }
});

app.put('/api/users/:id', async (req, res) => {
<<<<<<< HEAD
  try {
    const { id } = req.params;
    const { is_admin } = req.body;

    await pool.query('UPDATE users SET is_admin = $1 WHERE id = $2', [is_admin, id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Ошибка обновления" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});
=======
  const { id } = req.params;
  const { is_admin } = req.body;
  await pool.query('UPDATE users SET is_admin = $1 WHERE id = $2', [is_admin, id]);
  res.json({ success: true });
});









const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log("Сервер запущен на порту", {PORT});
});


>>>>>>> 6747a67d1f10c72341c0395d613eb687c7678e80
