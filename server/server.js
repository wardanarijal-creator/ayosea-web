const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000; // API runs on port 3000 inside EC2
const SECRET_KEY = 'ayosea-secret-key-change-this';
const DB_FILE = path.join(__dirname, 'db.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(UPLOAD_DIR)); // Serve uploaded images

// Ensure directories exist
fs.ensureDirSync(UPLOAD_DIR);

// --- INITIAL DATA SEEDING ---
if (!fs.existsSync(DB_FILE)) {
  const initialData = {
    users: [
        { id: 'admin', name: 'Admin Ayosea', email: 'admin@ayosea.com', password: 'admin', role: 'super_admin' },
        { id: 'u1', name: 'Budi Santoso', email: 'budi@test.com', password: '123', role: 'viewer' },
        { id: 'u2', name: 'Siti Aminah', email: 'siti@test.com', password: '123', role: 'seller' },
        { id: 'u3', name: 'Rina Nose', email: 'rina@test.com', password: '123', role: 'viewer' }
    ],
    destinations: [
      {
        id: '1',
        name: 'Pantai Tiga Warna',
        type: 'Beach',
        description: 'Kawasan konservasi yang terkenal dengan gradasi air tiga warna (biru, hijau, bening) dan terumbu karang yang masih sangat alami. Pengunjung dibatasi untuk menjaga kelestarian alam.',
        image: 'https://picsum.photos/id/10/800/600',
        rating: 4.8,
        location: 'Sendang Biru, Malang Selatan',
        mapUrl: 'https://goo.gl/maps/example1',
        status: 'approved'
      },
      {
        id: '2',
        name: 'Konservasi Mangrove Clungup',
        type: 'Mangrove',
        description: 'Jelajahi hutan mangrove lebat yang melindungi garis pantai. Anda bisa ikut serta menanam bibit bakau sebagai jejak kebaikan untuk alam.',
        image: 'https://picsum.photos/id/11/800/600',
        rating: 4.9,
        location: 'Sitiarjo, Malang Selatan',
        mapUrl: 'https://goo.gl/maps/example2',
        status: 'approved'
      },
      {
        id: '3',
        name: 'Pantai Goa Cina',
        type: 'Beach',
        description: 'Formasi batuan karang yang memukau dan ombak yang kuat khas pantai selatan. Sempurna untuk melihat matahari terbenam yang dramatis.',
        image: 'https://picsum.photos/id/12/800/600',
        rating: 4.7,
        location: 'Sumbermanjing Wetan',
        mapUrl: 'https://goo.gl/maps/example3',
        status: 'approved'
      },
      {
        id: '4',
        name: 'Air Terjun Banyu Anjlok',
        type: 'River',
        description: 'Fenomena langka air terjun yang mengalir langsung ke bibir pantai. Dapat diakses dengan perahu nelayan atau trekking menantang.',
        image: 'https://picsum.photos/id/13/800/600',
        rating: 4.8,
        location: 'Dampit, Malang Selatan',
        mapUrl: 'https://goo.gl/maps/example4',
        status: 'approved'
      }
    ],
    activities: [
      {
        id: 'a1',
        title: 'Paket Penanaman Mangrove',
        type: 'Volunteering',
        duration: '2 Jam',
        price: 50000,
        image: 'https://picsum.photos/id/14/800/600',
        status: 'approved'
      },
      {
        id: 'a2',
        title: 'Snorkeling di Teluk Asmara',
        type: 'Adventure',
        duration: '4 Jam',
        price: 150000,
        image: 'https://picsum.photos/id/15/800/600',
        status: 'approved'
      }
    ],
    rentals: [
      {
        id: 'r1',
        name: 'Tenda Dome Kapasitas 4 Orang',
        category: 'Equipment',
        price: 60000,
        unit: 'per malam',
        image: 'https://picsum.photos/id/16/800/600',
        description: 'Tenda double layer anti hujan, pasak lengkap, dan alas terpal. Kondisi bersih dan wangi.',
        status: 'approved',
        authorId: 'admin',
        authorName: 'Ayosea Rental'
      },
      {
        id: 'r2',
        name: 'Kamera Underwater GoPro Hero',
        category: 'Photograph',
        price: 100000,
        unit: 'per hari',
        image: 'https://picsum.photos/id/17/800/600',
        description: 'Abadikan momen snorkelingmu. Sudah termasuk memori 32GB dan tongsis.',
        status: 'approved',
        authorId: 'u2',
        authorName: 'Siti Rental'
      }
    ],
    products: [
      {
        id: 'p1',
        name: 'Sambal Cumi Khas Malang',
        category: 'Food',
        price: 35000,
        stock: 50,
        image: 'https://picsum.photos/id/18/800/600',
        description: 'Sambal cumi pedas gurih, dimasak dengan resep tradisional nelayan Sendang Biru. Tahan 1 bulan.',
        status: 'approved',
        authorId: 'u2',
        authorName: 'Dapur Bu Siti'
      },
      {
        id: 'p2',
        name: 'Kaos Souvenir Ayosea',
        category: 'Fashion',
        price: 85000,
        stock: 100,
        image: 'https://picsum.photos/id/19/800/600',
        description: 'Kaos katun combed 30s nyaman dipakai, desain eksklusif pantai selatan.',
        status: 'approved',
        authorId: 'admin',
        authorName: 'Ayosea Official'
      }
    ],
    videos: [
        {
            id: 'v1',
            title: 'Pesona Pantai Tiga Warna',
            category: 'Tourism',
            videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Dummy link
            thumbnail: 'https://picsum.photos/id/20/800/600',
            description: 'Intip keindahan gradasi air laut yang memukau di pantai konservasi ini.'
        }
    ],
    orders: [],
    reviews: [
        // Destination 1
        {
            id: 'rv1',
            item_id: '1', 
            userId: 'u1',
            userName: 'Budi Santoso',
            rating: 5,
            text: 'Tempatnya benar-benar bersih dan terjaga. Wajib reservasi dulu ya teman-teman karena kuota pengunjung dibatasi demi konservasi. Pemandangan bawah lautnya juara!',
            date: new Date().toISOString(),
            likes: 15
        },
        {
            id: 'rv2',
            item_id: '1',
            userId: 'u3',
            userName: 'Rina Nose',
            rating: 4,
            text: 'Akses jalannya agak menantang, tapi terbayar lunas pas sampai pantai. Airnya jernih banget!',
            date: new Date(Date.now() - 86400000).toISOString(),
            likes: 8
        },
        // Destination 2
        {
            id: 'rv3',
            item_id: '2',
            userId: 'u1',
            userName: 'Budi Santoso',
            rating: 5,
            text: 'Sangat edukatif. Anak-anak senang bisa ikut menanam bakau. Udaranya sejuk.',
            date: new Date().toISOString(),
            likes: 3
        },
        // Destination 3
        {
            id: 'rv3a',
            item_id: '3',
            userId: 'u2',
            userName: 'Siti Aminah',
            rating: 5,
            text: 'Ombaknya besar khas pantai selatan, suara deburannya menenangkan. Sangat cocok untuk camping ceria bersama keluarga.',
            date: new Date().toISOString(),
            likes: 10
        },
        {
            id: 'rv3b',
            item_id: '3',
            userId: 'admin',
            userName: 'Admin Ayosea',
            rating: 5,
            text: 'Salah satu spot sunset terbaik di Malang Selatan.',
            date: new Date().toISOString(),
            likes: 25
        },
        // Destination 4
        {
            id: 'rv4a',
            item_id: '4',
            userId: 'u3',
            userName: 'Rina Nose',
            rating: 4,
            text: 'Unik banget air terjunnya langsung jatuh ke pasir pantai. Hati-hati kalau main air di bawah air terjunnya ya.',
            date: new Date().toISOString(),
            likes: 6
        },
        // Activity a1
        {
            id: 'rva1',
            item_id: 'a1',
            userId: 'u1',
            userName: 'Budi Santoso',
            rating: 5,
            text: 'Pengalaman yang sangat berharga. Pemandu menjelaskan fungsi mangrove dengan sangat baik.',
            date: new Date().toISOString(),
            likes: 4
        },
        // Activity a2
        {
            id: 'rva2',
            item_id: 'a2',
            userId: 'u3',
            userName: 'Rina Nose',
            rating: 5,
            text: 'Terumbu karangnya masih sehat-sehat. Ikannya banyak. Worth it banget!',
            date: new Date().toISOString(),
            likes: 7
        },
        // Rental r1
        {
            id: 'rv4',
            item_id: 'r1',
            userId: 'u3',
            userName: 'Rina Nose',
            rating: 5,
            text: 'Tendanya bersih, tidak bau apek. Pemasangannya juga diajari sama mas-masnya. Recommended buat camping ceria.',
            date: new Date().toISOString(),
            likes: 5
        },
        // Rental r2
        {
            id: 'rvr2',
            item_id: 'r2',
            userId: 'u1',
            userName: 'Budi Santoso',
            rating: 5,
            text: 'Kamera berfungsi normal, hasil foto jernih. Baterai awet seharian.',
            date: new Date().toISOString(),
            likes: 2
        },
        // Product p1
        {
            id: 'rv5',
            item_id: 'p1',
            userId: 'u1',
            userName: 'Budi Santoso',
            rating: 5,
            text: 'Pedasnya nampol! Cuminya banyak nggak pelit. Cocok banget dimakan pakai nasi hangat.',
            date: new Date().toISOString(),
            likes: 12
        },
        // Product p2
        {
            id: 'rvp2',
            item_id: 'p2',
            userId: 'u3',
            userName: 'Rina Nose',
            rating: 4,
            text: 'Bahan kaosnya adem, sablonnya rapi. Ukurannya pas sesuai deskripsi.',
            date: new Date().toISOString(),
            likes: 3
        }
    ],
    likes: {
        '1': 145, '2': 89, '3': 230, '4': 112,
        'a1': 45, 'a2': 67,
        'r1': 24, 'r2': 18,
        'p1': 56, 'p2': 33
    }
  };
  fs.writeJsonSync(DB_FILE, initialData);
}

// Database Helper
const getDb = () => fs.readJsonSync(DB_FILE);
const saveDb = (data) => fs.writeJsonSync(DB_FILE, data, { spaces: 2 });

// File Upload Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// --- ROUTES ---

// 1. Upload
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  // Return full public URL. In production, change 'localhost' to your EC2 IP
  const protocol = req.protocol;
  const host = req.get('host'); // Will capture IP:Port
  const fullUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
  res.json({ url: fullUrl });
});

// 2. Auth
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role } = req.body;
  const db = getDb();
  
  if (db.users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  const newUser = { id: Date.now().toString(), name, email, password, role };
  db.users.push(newUser);
  saveDb(db);

  const token = jwt.sign({ id: newUser.id, role: newUser.role }, SECRET_KEY);
  res.json({ user: newUser, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = getDb();
  const user = db.users.find(u => u.email === email && u.password === password);

  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY);
  res.json({ user, token });
});

app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const db = getDb();
    const user = db.users.find(u => u.id === decoded.id);
    if (user) res.json(user);
    else res.status(404).json({ error: 'User not found' });
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// 3. CRUD Helpers
const createCrud = (endpoint, key) => {
  app.get(`/api/${endpoint}`, (req, res) => {
    const db = getDb();
    res.json(db[key]);
  });
  
  app.post(`/api/${endpoint}`, (req, res) => {
    const db = getDb();
    const newItem = { id: Date.now().toString(), ...req.body };
    db[key].push(newItem);
    saveDb(db);
    res.json(newItem);
  });

  app.put(`/api/${endpoint}/:id`, (req, res) => {
    const db = getDb();
    const index = db[key].findIndex(i => i.id === req.params.id);
    if (index > -1) {
      db[key][index] = { ...db[key][index], ...req.body };
      saveDb(db);
      res.json(db[key][index]);
    } else {
      res.status(404).json({ error: 'Not found' });
    }
  });

  app.delete(`/api/${endpoint}/:id`, (req, res) => {
    const db = getDb();
    db[key] = db[key].filter(i => i.id !== req.params.id);
    saveDb(db);
    res.json({ success: true });
  });
};

createCrud('destinations', 'destinations');
createCrud('activities', 'activities');
createCrud('rentals', 'rentals');
createCrud('products', 'products');
createCrud('videos', 'videos');
createCrud('orders', 'orders');

// 4. Order Status Specific
app.put('/api/orders/:id/status', (req, res) => {
    const db = getDb();
    const order = db.orders.find(o => o.id === req.params.id);
    if (order) {
        order.status = req.body.status;
        saveDb(db);
        res.json(order);
    } else {
        res.status(404).json({ error: 'Order not found' });
    }
});

// 5. Social (Reviews & Likes)
app.get('/api/social/data', (req, res) => {
    const db = getDb();
    // Group reviews by itemId
    const groupedReviews = {};
    db.reviews.forEach(r => {
        if (!groupedReviews[r.item_id]) groupedReviews[r.item_id] = [];
        groupedReviews[r.item_id].push(r);
    });
    
    // In a real app, we decode token to get userLikes, here we send basic structure
    res.json({
        reviews: groupedReviews,
        likes: db.likes,
        userLikes: {} // Needs auth context usually
    });
});

app.post('/api/items/:id/reviews', (req, res) => {
    const db = getDb();
    const { userId, userName, rating, text, image } = req.body;
    const newReview = {
        id: Date.now().toString(),
        item_id: req.params.id,
        userId, userName, rating, text, image,
        date: new Date().toISOString(),
        likes: 0
    };
    db.reviews.unshift(newReview);
    saveDb(db);
    res.json(newReview);
});

app.post('/api/items/:id/like', (req, res) => {
    const db = getDb();
    const itemId = req.params.id;
    if (!db.likes[itemId]) db.likes[itemId] = 0;
    db.likes[itemId]++;
    saveDb(db);
    res.json({ count: db.likes[itemId] });
});

app.delete('/api/items/:id/like', (req, res) => {
    const db = getDb();
    const itemId = req.params.id;
    if (db.likes[itemId] > 0) db.likes[itemId]--;
    saveDb(db);
    res.json({ count: db.likes[itemId] });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
