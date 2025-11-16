// // --- Import required packages ---
// const express = require('express');
// const cors = require('cors');
// const bcrypt = require('bcrypt');
// const jwt =require('jsonwebtoken');
// const mongoose = require('mongoose');

// // --- Create the Express app ---
// const app = express();
// const PORT = 3000;
// const JWT_SECRET = 'your-super-secret-key-that-no-one-knows';

// // --- MONGODB CONNECTION ---
// const MONGO_URI = 'mongodb+srv://anishnagpalcs24_db_user:Wq2joZoKXJ3frXea@cluster0.4aei20j.mongodb.net/shopnext?appName=Cluster0';

// // --- Middleware ---
// app.use(cors());
// app.use(express.json());
// app.use((req, res, next) => {
//     res.set("Cache-Control", "no-store");
//     next();
// });


// // --- USER MODEL & SCHEMA (UPDATED) ---
// const userSchema = new mongoose.Schema({
//     name: { type: String, required: true },
//     email: { type: String, required: true, unique: true },
//     passwordHash: { type: String, required: true },
//     // --- NEW: CART ---
//     cart: [
//         {
//             // We will store the custom 'p1', 'p2' id, not the database _id
//             productId: { type: String, required: true },
//             quantity: { type: Number, required: true, default: 1 }
//         }
//     ]
// }, { timestamps: true });

// const User = mongoose.model('User', userSchema);


// // --- PRODUCT MODEL & SCHEMA ---
// const productSchema = new mongoose.Schema({
//     id: { type: String, required: true, unique: true },
//     name: { type: String, required: true },
//     price: { type: Number, required: true },
//     rating: { type: Number },
//     reviews: { type: Number },
//     image: { type: String },
//     category: { type: String },
//     description: { type: String },
//     specs: { type: Map, of: String }
// });

// const Product = mongoose.model('Product', productSchema);


// // --- NEW: AUTHENTICATION MIDDLEWARE ---
// // This function protects routes. It checks for a valid token.
// const authMiddleware = (req, res, next) => {
//     // 1. Get the token from the header
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//         return res.status(401).json({ message: 'No token provided, authorization denied.' });
//     }
    
//     const token = authHeader.split(' ')[1]; // Get "token" from "Bearer token"

//     try {
//         // 2. Verify the token
//         const decoded = jwt.verify(token, JWT_SECRET);
//         // 3. Add the user's ID to the request object
//         req.userId = decoded.userId; 
//         next(); // Move to the next function (the actual endpoint)
//     } catch (error) {
//         res.status(401).json({ message: 'Token is not valid.' });
//     }
// };


// // --- API ENDPOINTS ---

// // 1. GET all products
// app.get('/api/products', async (req, res) => {
//     try {
//         const products = await Product.find({});
//         res.json(products);
//     } catch (error) {
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // 2. GET a single product by ID
// app.get('/api/products/:id', async (req, res) => {
//     try {
//         const product = await Product.findOne({ id: req.params.id });
//         if (!product) {
//             return res.status(404).json({ message: 'Product not found' });
//         }
//         res.json(product);
//     } catch (error) {
//         res.status(500).json({ message: "Server error" });
//     }
// });


// // --- AUTHENTICATION ENDPOINTS ---

// // 3. POST /api/login
// app.post('/api/login', async (req, res) => {
//     try {
//         const { email, password } = req.body;
//         const user = await User.findOne({ email: email });
//         if (!user) {
//             return res.status(401).json({ message: 'Invalid email or password' });
//         }
//         const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);
//         if (!isPasswordCorrect) {
//             return res.status(401).json({ message: 'Invalid email or password' });
//         }
//         const token = jwt.sign(
//             { userId: user._id, email: user.email },
//             JWT_SECRET,
//             { expiresIn: '1h' }
//         );
//         res.json({
//             message: 'Login successful!',
//             token: token,
//             username: user.name.split(' ')[0]
//         });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error' });
//     }
// });

// // 4. POST /api/signup
// app.post('/api/signup', async (req, res) => {
//     try {
//         const { name, email, password } = req.body;
//         const existingUser = await User.findOne({ email: email });
//         if (existingUser) {
//             return res.status(409).json({ message: 'Email already in use' });
//         }
//         const salt = await bcrypt.genSalt(10);
//         const passwordHash = await bcrypt.hash(password, salt);
//         const newUser = new User({
//             name: name,
//             email: email,
//             passwordHash: passwordHash,
//             cart: [] // Start with an empty cart
//         });
//         await newUser.save();
//         res.status(201).json({ message: 'Account created successfully! Please log in.' });
//     } catch (error) {
//         res.status(500).json({ message: 'Server error, please try again.' });
//     }
// });


// // --- NEW: CART ENDPOINTS (PROTECTED) ---

// // 5. GET /api/cart (Get user's cart)
// app.get('/api/cart', authMiddleware, async (req, res) => {
//     try {
//         // req.userId was added by the authMiddleware
//         const user = await User.findById(req.userId);
//         if (!user) {
//             return res.status(404).json({ message: "User not found" });
//         }

//         // 1. Get all product IDs from the user's cart
//         const productIds = user.cart.map(item => item.productId);

//         // 2. Find all products in the database that match those IDs
//         const products = await Product.find({ 'id': { $in: productIds } });

//         // 3. Combine product details (name, price, image) with cart quantity
//         const cartItems = user.cart.map(cartItem => {
//             const product = products.find(p => p.id === cartItem.productId);
//             // This check is important in case a product was deleted
//             if (!product) return null; 
            
//             return {
//                 // We must return the same object structure as the frontend expects
//                 id: product.id,
//                 name: product.name,
//                 price: product.price,
//                 image: product.image,
//                 quantity: cartItem.quantity 
//                 // We're copying all the main fields
//             };
//         }).filter(item => item !== null); // Filter out any null (deleted) products

//         res.json(cartItems);

//     } catch (error) {
//         console.error("Get Cart Error:", error);
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // 6. POST /api/cart (Add item to cart)
// app.post('/api/cart', authMiddleware, async (req, res) => {
//     const { productId } = req.body; // Get productId from frontend
    
//     try {
//         const user = await User.findById(req.userId);
//         if (!user) return res.status(404).json({ message: "User not found" });

//         // Find the product in the database to make sure it exists
//         const product = await Product.findOne({ id: productId });
//         if (!product) return res.status(404).json({ message: "Product not found" });

//         // Check if item is already in cart
//         const cartItem = user.cart.find(item => item.productId === productId);
//         if (cartItem) {
//             // For now, we just say it's already there
//             // Later, you could increase quantity here
//             return res.status(409).json({ message: "Item already in cart" });
//         }

//         // Add new item to cart
//         user.cart.push({ productId: productId, quantity: 1 });
//         await user.save();
        
//         // Return the full, newly-added item (matching frontend structure)
//         const newItem = {
//             id: product.id,
//             name: product.name,
//             price: product.price,
//             image: product.image,
//             quantity: 1
//         };

//         res.status(201).json(newItem);

//     } catch (error) {
//         console.error("Add Cart Error:", error);
//         res.status(500).json({ message: "Server error" });
//     }
// });

// // 7. DELETE /api/cart/:productId (Remove item from cart)
// app.delete('/api/cart/:productId', authMiddleware, async (req, res) => {
//     const { productId } = req.params;

//     try {
//         const user = await User.findById(req.userId);
//         if (!user) return res.status(404).json({ message: "User not found" });

//         // Remove the item from the user's cart array
//         user.cart = user.cart.filter(item => item.productId !== productId);
//         await user.save();

//         res.json({ message: "Item removed from cart" });

//     } catch (error) {
//         console.error("Remove Cart Error:", error);
//         res.status(500).json({ message: "Server error" });
//     }
// });


// // --- Product Seeding Endpoint ---
// app.get('/api/seedproducts', async (req, res) => {
//     const productsToSeed = [ /* ... all 17 product objects ... */ ];
//     try {
//         await Product.deleteMany({});
//         await Product.insertMany(productsToSeed);
//         res.status(201).json({ message: 'Products seeded successfully!' });
//     } catch (error) {
//         res.status(500).json({ message: "Server error during seeding" });
//     }
// });


// // --- CONNECT TO DB & START SERVER ---
// console.log("Connecting to MongoDB...");
// mongoose.connect(MONGO_URI)
//   .then(() => {
//     console.log("MongoDB connected successfully.");
//     app.listen(PORT, () => {
//         console.log(`Backend server is running on http://localhost:${PORT}`);
//     });
//   })
//   .catch(err => {
//     console.error("MongoDB connection error:", err.message);
//     process.exit(1);
//   });



// server.js
// Full backend: products, auth (signup/login), cart (protected), seed route,
// static file serving and cache-control disabled for development.

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-that-no-one-knows';
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://anishnagpalcs24_db_user:Wq2joZoKXJ3frXea@cluster0.4aei20j.mongodb.net/shopnext?appName=Cluster0';

// Middleware
app.use(cors());
app.use(express.json());
// Disable caching in development so front-end always receives fresh files
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

// Serve static frontend files from 'public' folder (images, css, client js if placed there)
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
// Also serve images that may live in the sibling 'frontend/images' directory
// (useful when images are kept in the frontend folder during development)
app.use('/images', express.static(path.join(__dirname, '..', 'frontend', 'images')));

// -------------------- Mongoose Schemas --------------------
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  cart: [
    {
      productId: { type: String, required: true },
      quantity: { type: Number, required: true, default: 1 }
    }
  ]
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // custom id used by frontend
  name: { type: String, required: true },
  price: { type: Number, required: true },
  rating: { type: Number, default: 4.5 },
  reviews: { type: Number, default: 0 },
  image: { type: String, default: '' },
  category: { type: String, default: 'general' },
  description: { type: String, default: '' },
  specs: { type: Map, of: String }
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('products', productSchema);

// -------------------- Auth middleware --------------------
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token invalid' });
  }
}

// -------------------- API Routes --------------------

const productsToSeed = [
    { id: 'p1', name: 'iPhone 16 Pro Max', price: 145999, category: 'Mobiles', rating: 4.9, reviews: 1200, image: '/frontend/images/promax.jpg', description: 'Latest iPhone 16 Pro Max' },
    { id: 'p2', name: 'PlayStation 5', price: 49990, category: 'Gaming', rating: 4.8, reviews: 5400, image: '/frontend/images/playstation.jpg', description: 'Sony PlayStation 5' },
    { id: 'p3', name: 'Dell Laptop', price: 59999, category: 'Laptops', rating: 4.6, reviews: 800, image: '/frontend/images/dell.jpg', description: 'Dell Inspiron series' },
    { id: 'p4', name: 'Samsung S24', price: 79999, category: 'Mobiles', rating: 4.7, reviews: 2100, image: '/frontend/images/samsung.jpg', description: 'Samsung Galaxy S24' },
    { id: 'p5', name: 'Sony Headphones', price: 9999, category: 'Headphones', rating: 4.5, reviews: 400, image: '/frontend/images/sony.jpg', description: 'Noise cancelling headphones' },
    { id: 'p6', name: 'Nike Shoes', price: 4999, category: 'Clothing', rating: 4.3, reviews: 900, image: '/frontend/images/nikeshoe.jpg', description: 'Comfortable running shoes' },
    { id: 'p7', name: 'Adidas Shoes', price: 3499, category: 'Clothing', rating: 4.2, reviews: 500, image: '/frontend/images/shoeadidas.jpg', description: 'Adidas casuals' },
    { id: 'p8', name: 'Canon Camera', price: 54999, category: 'Cameras', rating: 4.4, reviews: 300, image: '/frontend/images/canon.jpg', description: 'Canon DSLR' },
    { id: 'p9', name: 'Sony Camera', price: 64999, category: 'Cameras', rating: 4.6, reviews: 320, image: '/frontend/images/sonycam.jpg', description: 'Sony mirrorless' },
    { id: 'p10', name: 'Smart TV', price: 29999, category: 'Electronics', rating: 4.4, reviews: 600, image: '/frontend/images/tv.jpg', description: '4K Smart TV' },
    { id: 'p11', name: 'Levi Jeans', price: 2499, category: 'Clothing', rating: 4.1, reviews: 210, image: '/frontend/images/levijean.jpg', description: 'Levi regular fit' },
    { id: 'p12', name: 'BMW M4', price: 13500000, category: 'Automotive', rating: 4.9, reviews: 50, image: '/frontend/images/macbook.jpg', description: 'BMW M4' },
    { id: 'p13', name: 'Atomic Habits', price: 399, category: 'Books', rating: 4.8, reviews: 12000, image: '/frontend/images/atomichabit.jpg', description: 'By James Clear' },
    { id: 'p14', name: 'Power of Money', price: 299, category: 'Books', rating: 4.0, reviews: 120, image: '/frontend/images/pofmoney.jpg', description: 'Finance book' },
    { id: 'p15', name: 'Samsung Watch 2', price: 14999, category: 'Watches', rating: 4.3, reviews: 400, image: '/frontend/images/samwatch.png', description: 'Samsung smartwatch' },
    { id: 'p16', name: 'Ultra 2 Watch', price: 19999, category: 'Watches', rating: 4.5, reviews: 520, image: '/frontend/images/ultra2.jpg', description: 'Ultra series watch' },
    { id: 'p18', name: 'Airpods', price: 3999, category: 'Electronics', rating: 4.0, reviews: 800, image: '/frontend/images/airpods.jpg', description: 'Airpods' }, 
  ];


// GET all products
app.get('/api/products', async (req, res) => {
  try {
    // const products = await Product.find({}).sort({ name: 1 });
    const products = productsToSeed;
    res.send(products);
  } catch (err) {
    console.error('GET /api/products error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET single product by id
app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    console.error('GET /api/products/:id error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// SIGNUP
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password || !name) return res.status(400).json({ message: 'Missing fields' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = new User({ name, email, passwordHash, cart: [] });
    await user.save();

    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    console.error('POST /api/signup error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// LOGIN
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' });

    const token = jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ message: 'Login successful', token, username: user.name.split(' ')[0] });
  } catch (err) {
    console.error('POST /api/login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET authenticated user's cart
app.get('/api/cart', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const productIds = user.cart.map(ci => ci.productId);
    const products = await Product.find({ id: { $in: productIds } });

    const items = user.cart.map(ci => {
      const prod = products.find(p => p.id === ci.productId);
      if (!prod) return null;
      return {
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image: prod.image,
        quantity: ci.quantity
      };
    }).filter(Boolean);

    res.json(items);
  } catch (err) {
    console.error('GET /api/cart error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST add to cart
app.post('/api/cart', authMiddleware, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'Missing productId' });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const product = await Product.findOne({ id: productId });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const existing = user.cart.find(ci => ci.productId === productId);
    if (existing) {
      return res.status(409).json({ message: 'Item already in cart' });
    }

    user.cart.push({ productId, quantity: 1 });
    await user.save();

    res.status(201).json({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  } catch (err) {
    console.error('POST /api/cart error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE remove from cart
app.delete('/api/cart/:productId', authMiddleware, async (req, res) => {
  try {
    const productId = req.params.productId;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.cart = user.cart.filter(ci => ci.productId !== productId);
    await user.save();
    res.json({ message: 'Item removed' });
  } catch (err) {
    console.error('DELETE /api/cart/:productId error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// OPTIONAL: Clear cart (protected)
app.delete('/api/cart', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.cart = [];
    await user.save();
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error('DELETE /api/cart error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// SEED products route (use once to populate DB)
app.get('/api/seedproducts', async (req, res) => {
  const productsToSeed = [
    { id: 'p1', name: 'iPhone 16 Pro Max', price: 145999, category: 'Mobiles', rating: 4.9, reviews: 1200, image: '/frontend/images/16promax.jpg', description: 'Latest iPhone 16 Pro Max' },
    { id: 'p2', name: 'PlayStation 5', price: 49990, category: 'Gaming', rating: 4.8, reviews: 5400, image: '/frontend/images/ps5.jpg', description: 'Sony PlayStation 5' },
    { id: 'p3', name: 'Dell Laptop', price: 59999, category: 'Laptops', rating: 4.6, reviews: 800, image: '/frontend/images/dell.jpg', description: 'Dell Inspiron series' },
    { id: 'p4', name: 'Samsung S24', price: 79999, category: 'Mobiles', rating: 4.7, reviews: 2100, image: '/frontend/images/s24.jpg', description: 'Samsung Galaxy S24' },
    { id: 'p5', name: 'Sony Headphones', price: 9999, category: 'Headphones', rating: 4.5, reviews: 400, image: '/frontend/images/sony.jpg', description: 'Noise cancelling headphones' },
    { id: 'p6', name: 'Nike Shoes', price: 4999, category: 'Clothing', rating: 4.3, reviews: 900, image: '/frontend/images/nikeshoe.jpg', description: 'Comfortable running shoes' },
    { id: 'p7', name: 'Adidas Shoes', price: 3499, category: 'Clothing', rating: 4.2, reviews: 500, image: '/frontend/images/shoeadidas.jpg', description: 'Adidas casuals' },
    { id: 'p8', name: 'Canon Camera', price: 54999, category: 'Cameras', rating: 4.4, reviews: 300, image: '/frontend/images/canon.jpg', description: 'Canon DSLR' },
    { id: 'p9', name: 'Sony Camera', price: 64999, category: 'Cameras', rating: 4.6, reviews: 320, image: '/frontend/images/sonycam.jpg', description: 'Sony mirrorless' },
    { id: 'p10', name: 'Smart TV', price: 29999, category: 'Electronics', rating: 4.4, reviews: 600, image: '/frontend/images/tv.jpg', description: '4K Smart TV' },
    { id: 'p11', name: 'Levi Jeans', price: 2499, category: 'Clothing', rating: 4.1, reviews: 210, image: '/frontend/images/levijean.jpg', description: 'Levi regular fit' },
    { id: 'p12', name: 'BMW M4', price: 13500000, category: 'Automotive', rating: 4.9, reviews: 50, image: '/frontend/images/m4.jpg', description: 'BMW M4' },
    { id: 'p13', name: 'Atomic Habits', price: 399, category: 'Books', rating: 4.8, reviews: 12000, image: '/frontend/images/atomichabit.jpg', description: 'By James Clear' },
    { id: 'p14', name: 'Power of Money', price: 299, category: 'Books', rating: 4.0, reviews: 120, image: '/frontend/images/pofmoney.jpg', description: 'Finance book' },
    { id: 'p15', name: 'Samsung Watch 2', price: 14999, category: 'Watches', rating: 4.3, reviews: 400, image: '/frontend/images/samwatch2.png', description: 'Samsung smartwatch' },
    { id: 'p16', name: 'Ultra 2 Watch', price: 19999, category: 'Watches', rating: 4.5, reviews: 520, image: '/frontend/images/ultra2.jpg', description: 'Ultra series watch' },
    { id: 'p17', name: '16GB USB Drive', price: 399, category: 'Electronics', rating: 4.0, reviews: 80, image: '/frontend/images/usb16.jpg', description: 'USB 3.0' }
  ];

  try {
    await Product.deleteMany({});
    await Product.insertMany(productsToSeed);
    res.status(201).json({ message: 'Products seeded' });
  } catch (err) {
    console.error('SEED error:', err);
    res.status(500).json({ message: 'Seed failed' });
  }
});

// -------------------- Connect & Start --------------------
console.log('Connecting to MongoDB...');
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('MongoDB connected.');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Mongo connection error:', err);
    process.exit(1);
  });
