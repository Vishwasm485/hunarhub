const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'hunarhub-development-secret';

app.use(cors());
app.use(express.json());

const categories = ['Cobbler', 'Potter', 'Tailor', 'Artisan', 'Small Vendor'];

const users = [
  {
    id: 1,
    name: 'Nisha Rao',
    email: 'customer@hunarhub.local',
    role: 'customer',
    passwordHash: bcrypt.hashSync('customer123', 10),
  },
  {
    id: 2,
    name: 'Rafiq Ansari',
    email: 'vendor@hunarhub.local',
    role: 'entrepreneur',
    entrepreneurId: 1,
    passwordHash: bcrypt.hashSync('vendor123', 10),
  },
  {
    id: 3,
    name: 'Admin User',
    email: 'admin@hunarhub.local',
    role: 'admin',
    passwordHash: bcrypt.hashSync('admin123', 10),
  },
];

let entrepreneurs = [
  {
    id: 1,
    userId: 2,
    name: 'Rafiq Shoe Works',
    owner: 'Rafiq Ansari',
    category: 'Cobbler',
    location: 'Indiranagar',
    startingPrice: 120,
    rating: 4.8,
    verified: true,
    availability: 'Today, 4 PM - 8 PM',
    experience: '18 years repairing leather shoes, bags, and belts.',
    skills: ['Sole repair', 'Leather polish', 'Bag stitching'],
    services: ['Heel replacement', 'Sneaker cleaning', 'Formal shoe restoration'],
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    name: 'Mitti Kala Studio',
    owner: 'Sunita Kumhar',
    category: 'Potter',
    location: 'Jayanagar',
    startingPrice: 250,
    rating: 4.9,
    verified: true,
    availability: 'Tomorrow, 10 AM - 6 PM',
    experience: 'Third-generation kumhar crafting utility and festive pottery.',
    skills: ['Clay diya', 'Planters', 'Custom matka'],
    services: ['Bulk diya orders', 'Workshop booking', 'Custom earthenware'],
    image: 'https://images.unsplash.com/photo-1493106819501-66d381c466f1?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    name: 'Perfect Fit Tailors',
    owner: 'Meena Devi',
    category: 'Tailor',
    location: 'Koramangala',
    startingPrice: 180,
    rating: 4.7,
    verified: true,
    availability: 'Today, 11 AM - 7 PM',
    experience: 'Women-led tailoring unit for alterations and custom wear.',
    skills: ['Alterations', 'Blouse stitching', 'Uniforms'],
    services: ['Home measurement', 'Express alteration', 'Festive wear stitching'],
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    name: 'Haathkari Collective',
    owner: 'Asha Bano',
    category: 'Artisan',
    location: 'Malleshwaram',
    startingPrice: 300,
    rating: 4.9,
    verified: false,
    availability: 'Fri - Sun, 12 PM - 5 PM',
    experience: 'Local artisan group making hand-painted home decor.',
    skills: ['Block print', 'Wall plates', 'Gift hampers'],
    services: ['Custom gifting', 'Event decor', 'Bulk craft orders'],
    image: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
  },
];

let products = [
  { id: 1, name: 'Terracotta Planter Set', entrepreneurId: 2, price: 699, stock: 14, category: 'Potter' },
  { id: 2, name: 'Handmade Leather Wallet', entrepreneurId: 1, price: 499, stock: 8, category: 'Cobbler' },
  { id: 3, name: 'Cotton Utility Tote', entrepreneurId: 3, price: 349, stock: 22, category: 'Tailor' },
  { id: 4, name: 'Block-Printed Cushion Cover', entrepreneurId: 4, price: 399, stock: 12, category: 'Artisan' },
];

let serviceRequests = [
  {
    id: 'SR-1024',
    customerId: 1,
    customerName: 'Nisha Rao',
    entrepreneurId: 3,
    service: 'Express alteration',
    status: 'confirmed',
    preferredDate: '2026-05-30',
  },
  {
    id: 'SR-1025',
    customerId: 1,
    customerName: 'Nisha Rao',
    entrepreneurId: 1,
    service: 'Sneaker cleaning',
    status: 'pending',
    preferredDate: '2026-05-31',
  },
];

let orders = [
  {
    id: 'OR-2048',
    customerId: 1,
    customerName: 'Nisha Rao',
    productId: 1,
    quantity: 2,
    status: 'packed',
    total: 1398,
  },
];

let reviews = [
  { id: 1, entrepreneurId: 2, customerId: 1, customerName: 'Priya Menon', rating: 5, comment: 'Beautiful handmade planters.' },
];

let disputes = [
  { id: 'DP-301', orderId: 'OR-2048', customerName: 'Nisha Rao', status: 'open', issue: 'Need updated pickup timing.' },
];

function publicUser(user) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

function signUser(user) {
  return jwt.sign(publicUser(user), JWT_SECRET, { expiresIn: '8h' });
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have access to this resource' });
    }
    next();
  };
}

app.get('/', (req, res) => {
  res.json({
    message: 'HunarHub API is running',
    demoAccounts: {
      customer: 'customer@hunarhub.local / customer123',
      entrepreneur: 'vendor@hunarhub.local / vendor123',
      admin: 'admin@hunarhub.local / admin123',
    },
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role = 'customer', businessName, category, location } = req.body;
  const allowedRoles = ['customer', 'entrepreneur'];
  if (!name || !email || !password || !allowedRoles.includes(role)) {
    return res.status(400).json({ message: 'Valid name, email, password, and role are required' });
  }
  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const user = {
    id: users.length + 1,
    name,
    email: email.toLowerCase(),
    role,
    passwordHash: bcrypt.hashSync(password, 10),
  };

  if (role === 'entrepreneur') {
    const entrepreneur = {
      id: entrepreneurs.length + 1,
      userId: user.id,
      name: businessName || `${name}'s Hunar`,
      owner: name,
      category: category || 'Artisan',
      location: location || 'New locality',
      startingPrice: 100,
      rating: 0,
      verified: false,
      availability: 'Availability not set',
      experience: 'New HunarHub entrepreneur profile.',
      skills: ['New skill'],
      services: ['Custom service'],
      image: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=900&q=80',
    };
    entrepreneurs.push(entrepreneur);
    user.entrepreneurId = entrepreneur.id;
  }

  users.push(user);
  res.status(201).json({ user: publicUser(user), token: signUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password, role } = req.body;
  const user = users.find((item) => item.email.toLowerCase() === String(email).toLowerCase());
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (role && user.role !== role) {
    return res.status(403).json({ message: `This account is registered as ${user.role}` });
  }

  res.json({ user: publicUser(user), token: signUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/categories', (req, res) => {
  res.json(categories);
});

app.get('/api/entrepreneurs', (req, res) => {
  const { category, location, maxPrice, q } = req.query;
  const result = entrepreneurs.filter((entrepreneur) => {
    const searchText = `${entrepreneur.name} ${entrepreneur.owner} ${entrepreneur.category} ${entrepreneur.skills.join(' ')}`.toLowerCase();
    return (
      (!category || category === 'All' || entrepreneur.category === category) &&
      (!location || location === 'All locations' || entrepreneur.location === location) &&
      (!maxPrice || entrepreneur.startingPrice <= Number(maxPrice)) &&
      (!q || searchText.includes(String(q).toLowerCase()))
    );
  });

  res.json(result);
});

app.get('/api/entrepreneurs/:id', (req, res) => {
  const entrepreneur = entrepreneurs.find((item) => item.id === Number(req.params.id));
  if (!entrepreneur) {
    return res.status(404).json({ message: 'Entrepreneur not found' });
  }

  res.json({
    ...entrepreneur,
    products: products.filter((product) => product.entrepreneurId === entrepreneur.id),
    reviews: reviews.filter((review) => review.entrepreneurId === entrepreneur.id),
  });
});

app.patch('/api/entrepreneurs/:id', requireAuth, requireRole('entrepreneur', 'admin'), (req, res) => {
  const entrepreneurId = Number(req.params.id);
  if (req.user.role === 'entrepreneur' && req.user.entrepreneurId !== entrepreneurId) {
    return res.status(403).json({ message: 'Entrepreneurs can only edit their own profile' });
  }

  entrepreneurs = entrepreneurs.map((item) =>
    item.id === entrepreneurId ? { ...item, ...req.body, id: entrepreneurId } : item,
  );
  res.json(entrepreneurs.find((item) => item.id === entrepreneurId));
});

app.get('/api/products', (req, res) => {
  res.json(products.map((product) => ({
    ...product,
    maker: entrepreneurs.find((entrepreneur) => entrepreneur.id === product.entrepreneurId)?.name || 'Unknown maker',
  })));
});

app.post('/api/products', requireAuth, requireRole('entrepreneur'), (req, res) => {
  const { name, price, stock = 1, category } = req.body;
  if (!name || !price) {
    return res.status(400).json({ message: 'Product name and price are required' });
  }

  const product = {
    id: products.length + 1,
    name,
    entrepreneurId: req.user.entrepreneurId,
    price: Number(price),
    stock: Number(stock),
    category: category || entrepreneurs.find((item) => item.id === req.user.entrepreneurId)?.category || 'Artisan',
  };
  products = [product, ...products];
  res.status(201).json(product);
});

app.post('/api/service-requests', requireAuth, requireRole('customer'), (req, res) => {
  const { entrepreneurId, service, preferredDate } = req.body;
  if (!entrepreneurId || !service) {
    return res.status(400).json({ message: 'entrepreneurId and service are required' });
  }

  const request = {
    id: `SR-${1024 + serviceRequests.length + 1}`,
    customerId: req.user.id,
    customerName: req.user.name,
    entrepreneurId: Number(entrepreneurId),
    service,
    status: 'pending',
    preferredDate: preferredDate || null,
  };
  serviceRequests = [request, ...serviceRequests];
  res.status(201).json(request);
});

app.get('/api/service-requests', requireAuth, (req, res) => {
  if (req.user.role === 'customer') {
    return res.json(serviceRequests.filter((request) => request.customerId === req.user.id));
  }
  if (req.user.role === 'entrepreneur') {
    return res.json(serviceRequests.filter((request) => request.entrepreneurId === req.user.entrepreneurId));
  }
  res.json(serviceRequests);
});

app.patch('/api/service-requests/:id/status', requireAuth, requireRole('entrepreneur', 'admin'), (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ['pending', 'confirmed', 'rejected', 'completed'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid request status' });
  }

  const existing = serviceRequests.find((request) => request.id === req.params.id);
  if (!existing) {
    return res.status(404).json({ message: 'Service request not found' });
  }
  if (req.user.role === 'entrepreneur' && existing.entrepreneurId !== req.user.entrepreneurId) {
    return res.status(403).json({ message: 'Entrepreneurs can only manage their own requests' });
  }

  serviceRequests = serviceRequests.map((request) =>
    request.id === req.params.id ? { ...request, status } : request,
  );
  res.json(serviceRequests.find((request) => request.id === req.params.id));
});

app.post('/api/orders', requireAuth, requireRole('customer'), (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = products.find((item) => item.id === Number(productId));
  if (!product) {
    return res.status(400).json({ message: 'A valid productId is required' });
  }
  if (product.stock < quantity) {
    return res.status(409).json({ message: 'Requested quantity exceeds stock' });
  }

  product.stock -= Number(quantity);
  const order = {
    id: `OR-${2048 + orders.length + 1}`,
    customerId: req.user.id,
    customerName: req.user.name,
    productId: product.id,
    quantity: Number(quantity),
    status: 'placed',
    total: product.price * Number(quantity),
  };
  orders = [order, ...orders];
  res.status(201).json(order);
});

app.get('/api/orders', requireAuth, (req, res) => {
  if (req.user.role === 'customer') {
    return res.json(orders.filter((order) => order.customerId === req.user.id));
  }
  if (req.user.role === 'entrepreneur') {
    const ownProductIds = products
      .filter((product) => product.entrepreneurId === req.user.entrepreneurId)
      .map((product) => product.id);
    return res.json(orders.filter((order) => ownProductIds.includes(order.productId)));
  }
  res.json(orders);
});

app.post('/api/reviews', requireAuth, requireRole('customer'), (req, res) => {
  const { entrepreneurId, rating, comment } = req.body;
  if (!entrepreneurId || !rating) {
    return res.status(400).json({ message: 'entrepreneurId and rating are required' });
  }

  const review = {
    id: reviews.length + 1,
    entrepreneurId: Number(entrepreneurId),
    customerId: req.user.id,
    customerName: req.user.name,
    rating: Number(rating),
    comment: comment || '',
  };
  reviews = [review, ...reviews];
  res.status(201).json(review);
});

app.get('/api/admin/analytics', requireAuth, requireRole('admin'), (req, res) => {
  const completedRequests = serviceRequests.filter((request) => request.status === 'completed').length;
  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  res.json({
    registeredEntrepreneurs: entrepreneurs.length,
    activeUsers: users.filter((user) => user.role !== 'admin').length,
    serviceRequestConversionRate: serviceRequests.length
      ? Number(((completedRequests / serviceRequests.length) * 100).toFixed(1))
      : 0,
    productSalesVolume: orders.reduce((sum, order) => sum + order.quantity, 0),
    averageEntrepreneurEarnings: entrepreneurs.length ? Math.round(totalRevenue / entrepreneurs.length) : 0,
    customerSatisfactionRating: 4.8,
    pendingVerifications: entrepreneurs.filter((entrepreneur) => !entrepreneur.verified).length,
    openDisputes: disputes.filter((dispute) => dispute.status === 'open').length,
  });
});

app.patch('/api/admin/entrepreneurs/:id/verification', requireAuth, requireRole('admin'), (req, res) => {
  const entrepreneurId = Number(req.params.id);
  entrepreneurs = entrepreneurs.map((entrepreneur) =>
    entrepreneur.id === entrepreneurId ? { ...entrepreneur, verified: Boolean(req.body.verified) } : entrepreneur,
  );
  res.json(entrepreneurs.find((entrepreneur) => entrepreneur.id === entrepreneurId));
});

app.get('/api/admin/disputes', requireAuth, requireRole('admin'), (req, res) => {
  res.json(disputes);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
