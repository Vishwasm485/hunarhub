import { useMemo, useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api'

const categories = ['All', 'Cobbler', 'Potter', 'Tailor', 'Artisan', 'Small Vendor']
const demoAccounts = {
  customer: { email: 'customer@hunarhub.local', password: 'customer123' },
  entrepreneur: { email: 'vendor@hunarhub.local', password: 'vendor123' },
  admin: { email: 'admin@hunarhub.local', password: 'admin123' },
}

const seedEntrepreneurs = [
  {
    id: 1,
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
]

const seedProducts = [
  { id: 1, name: 'Terracotta Planter Set', maker: 'Mitti Kala Studio', entrepreneurId: 2, price: 699, category: 'Potter', stock: 14 },
  { id: 2, name: 'Handmade Leather Wallet', maker: 'Rafiq Shoe Works', entrepreneurId: 1, price: 499, category: 'Cobbler', stock: 8 },
  { id: 3, name: 'Cotton Utility Tote', maker: 'Perfect Fit Tailors', entrepreneurId: 3, price: 349, category: 'Tailor', stock: 22 },
  { id: 4, name: 'Block-Printed Cushion Cover', maker: 'Haathkari Collective', entrepreneurId: 4, price: 399, category: 'Artisan', stock: 12 },
]

const seedRequests = [
  { id: 'SR-1024', customerId: 1, customerName: 'Nisha Rao', service: 'Express alteration', entrepreneurId: 3, vendor: 'Perfect Fit Tailors', status: 'confirmed', preferredDate: '2026-05-30' },
  { id: 'SR-1025', customerId: 1, customerName: 'Nisha Rao', service: 'Sneaker cleaning', entrepreneurId: 1, vendor: 'Rafiq Shoe Works', status: 'pending', preferredDate: '2026-05-31' },
]

const seedOrders = [
  { id: 'OR-2048', customerId: 1, customerName: 'Nisha Rao', productId: 1, item: 'Terracotta Planter Set', quantity: 2, status: 'packed', total: 1398 },
]

const money = new Intl.NumberFormat('en-IN')

function normalizeStatus(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function App() {
  const [activeView, setActiveView] = useState('home')
  const [authMode, setAuthMode] = useState('login')
  const [authRole, setAuthRole] = useState('customer')
  const [currentUser, setCurrentUser] = useState(null)
  const [token, setToken] = useState('')
  const [authForm, setAuthForm] = useState({
    name: '',
    email: demoAccounts.customer.email,
    password: demoAccounts.customer.password,
    businessName: '',
    category: 'Artisan',
    location: '',
  })
  const [activeCategory, setActiveCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('All locations')
  const [maxPrice, setMaxPrice] = useState(500)
  const [entrepreneurs, setEntrepreneurs] = useState(seedEntrepreneurs)
  const [products, setProducts] = useState(seedProducts)
  const [requests, setRequests] = useState(seedRequests)
  const [orders, setOrders] = useState(seedOrders)
  const [selected, setSelected] = useState(seedEntrepreneurs[0])
  const [selectedService, setSelectedService] = useState('')
  const [preferredDate, setPreferredDate] = useState('2026-06-01')
  const [cartItem, setCartItem] = useState(null)
  const [reviewDraft, setReviewDraft] = useState({ rating: 5, comment: '' })
  const [vendorTab, setVendorTab] = useState('requests')
  const [profileDraft, setProfileDraft] = useState({
    name: 'Rafiq Shoe Works',
    availability: 'Today, 4 PM - 8 PM',
    startingPrice: 120,
    service: 'Leather bag repair',
    productName: 'Polish Care Kit',
    productPrice: 249,
    productStock: 10,
  })
  const [toast, setToast] = useState('')

  const locations = useMemo(() => ['All locations', ...new Set(entrepreneurs.map((item) => item.location))], [entrepreneurs])
  const filteredEntrepreneurs = useMemo(() => {
    return entrepreneurs.filter((item) => {
      const searchText = `${item.name} ${item.owner} ${item.category} ${item.location} ${item.skills.join(' ')}`.toLowerCase()
      return (
        (activeCategory === 'All' || item.category === activeCategory) &&
        (location === 'All locations' || item.location === location) &&
        item.startingPrice <= Number(maxPrice) &&
        searchText.includes(query.toLowerCase())
      )
    })
  }, [activeCategory, entrepreneurs, location, maxPrice, query])

  const ownEntrepreneur = entrepreneurs.find((item) => item.id === currentUser?.entrepreneurId) || entrepreneurs[0]
  const customerRequests = requests.filter((request) => request.customerId === currentUser?.id || request.customerName === currentUser?.name)
  const customerOrders = orders.filter((order) => order.customerId === currentUser?.id || order.customerName === currentUser?.name)
  const ownRequests = requests.filter((request) => request.entrepreneurId === ownEntrepreneur.id)
  const ownProducts = products.filter((product) => product.entrepreneurId === ownEntrepreneur.id)
  const ownProductIds = ownProducts.map((product) => product.id)
  const vendorOrders = orders.filter((order) => ownProductIds.includes(order.productId))
  const pendingApprovals = entrepreneurs.filter((item) => !item.verified)
  const completedRequests = requests.filter((item) => item.status === 'completed').length
  const salesValue = orders.reduce((sum, order) => sum + order.total, 0)

  const analytics = {
    registeredEntrepreneurs: entrepreneurs.length,
    activeUsers: 1284,
    conversion: `${Math.round((completedRequests / Math.max(requests.length, 1)) * 100)}%`,
    salesVolume: orders.reduce((sum, order) => sum + order.quantity, 0),
    earnings: salesValue,
    satisfaction: '4.8',
  }

  const navItems = [
    { view: 'home', label: 'Home' },
    { view: 'marketplace', label: 'Marketplace' },
    { view: 'customer', label: 'My activity', role: 'customer' },
    { view: 'entrepreneur', label: 'Vendor desk', role: 'entrepreneur' },
    { view: 'admin', label: 'Admin', role: 'admin' },
  ]

  function routeTo(view) {
    const target = navItems.find((item) => item.view === view)
    if (target?.role && currentUser?.role !== target.role) {
      setAuthRole(target.role)
      setAuthMode('login')
      setActiveView('auth')
      setToast(`Login as ${target.role} to open this workspace`)
      return
    }
    setActiveView(view)
  }

  function updateAuthRole(role) {
    setAuthRole(role)
    setAuthForm((form) => ({ ...form, email: demoAccounts[role]?.email || '', password: demoAccounts[role]?.password || '' }))
  }

  async function submitAuth(event) {
    event.preventDefault()
    const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register'
    const payload = authMode === 'login'
      ? { email: authForm.email, password: authForm.password, role: authRole }
      : { ...authForm, role: authRole }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message)
      }
      const data = await response.json()
      finishLogin(data.user, data.token)
    } catch {
      const fallbackUser = {
        id: authRole === 'customer' ? 1 : authRole === 'entrepreneur' ? 2 : 3,
        name: authForm.name || (authRole === 'admin' ? 'Admin User' : authRole === 'entrepreneur' ? 'Rafiq Ansari' : 'Nisha Rao'),
        email: authForm.email,
        role: authRole,
        entrepreneurId: authRole === 'entrepreneur' ? 1 : undefined,
      }
      finishLogin(fallbackUser, 'local-demo-token')
      setToast('Demo mode active. Start the backend for saved login data.')
    }
  }

  function finishLogin(user, nextToken) {
    setCurrentUser(user)
    setToken(nextToken)
    setActiveView(user.role === 'customer' ? 'marketplace' : user.role)
    setToast(`Welcome, ${user.name}`)
  }

  function logout() {
    setCurrentUser(null)
    setToken('')
    setCartItem(null)
    setSelectedService('')
    setActiveView('home')
    setToast('Logged out')
  }

  function requireCustomer(actionName) {
    if (currentUser?.role === 'customer') {
      return true
    }
    setAuthRole('customer')
    setAuthMode('login')
    setActiveView('auth')
    setToast(`Customer login is required to ${actionName}`)
    return false
  }

  function startBooking(service) {
    if (!requireCustomer('book a service')) {
      return
    }
    setSelectedService(service)
  }

  async function confirmBooking(event) {
    event.preventDefault()
    if (!selectedService) {
      setToast('Select a service first')
      return
    }
    const request = {
      id: `SR-${1026 + requests.length}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      service: selectedService,
      entrepreneurId: selected.id,
      vendor: selected.name,
      status: 'pending',
      preferredDate,
    }
    setRequests([request, ...requests])
    setSelectedService('')
    setActiveView('customer')
    setToast(`Booking sent to ${selected.name}`)

    if (token && token !== 'local-demo-token') {
      await fetch(`${API_URL}/service-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ entrepreneurId: selected.id, service: request.service, preferredDate }),
      }).catch(() => undefined)
    }
  }

  function startCheckout(product) {
    if (!requireCustomer('buy products')) {
      return
    }
    setCartItem(product)
  }

  function confirmCheckout(event) {
    event.preventDefault()
    if (!cartItem) {
      return
    }
    const order = {
      id: `OR-${2049 + orders.length}`,
      customerId: currentUser.id,
      customerName: currentUser.name,
      productId: cartItem.id,
      item: cartItem.name,
      quantity: 1,
      status: 'placed',
      total: cartItem.price,
    }
    setOrders([order, ...orders])
    setProducts(products.map((item) => item.id === cartItem.id ? { ...item, stock: Math.max(item.stock - 1, 0) } : item))
    setCartItem(null)
    setActiveView('customer')
    setToast(token === 'local-demo-token' ? `Demo order placed for ${order.item}` : `Order placed for ${order.item}`)
  }

  function updateRequestStatus(requestId, status) {
    setRequests(requests.map((request) => request.id === requestId ? { ...request, status } : request))
    setToast(`Request ${requestId} marked ${status}`)
  }

  function updateOrderStatus(orderId, status) {
    setOrders(orders.map((order) => order.id === orderId ? { ...order, status } : order))
    setToast(`Order ${orderId} marked ${status}`)
  }

  function saveProfile(event) {
    event.preventDefault()
    setEntrepreneurs(entrepreneurs.map((item) =>
      item.id === ownEntrepreneur.id
        ? {
            ...item,
            name: profileDraft.name,
            availability: profileDraft.availability,
            startingPrice: Number(profileDraft.startingPrice),
            services: Array.from(new Set([...item.services, profileDraft.service].filter(Boolean))),
          }
        : item,
    ))
    setToast('Entrepreneur profile updated')
  }

  function addProduct(event) {
    event.preventDefault()
    const product = {
      id: products.length + 1,
      name: profileDraft.productName,
      maker: ownEntrepreneur.name,
      entrepreneurId: ownEntrepreneur.id,
      price: Number(profileDraft.productPrice),
      stock: Number(profileDraft.productStock),
      category: ownEntrepreneur.category,
    }
    setProducts([product, ...products])
    setToast('Product listing added')
  }

  function verifyEntrepreneur(id) {
    setEntrepreneurs(entrepreneurs.map((item) => item.id === id ? { ...item, verified: true } : item))
    setToast('Entrepreneur verified')
  }

  function submitReview(event) {
    event.preventDefault()
    if (!requireCustomer('submit feedback')) {
      return
    }
    setToast(`Thanks for rating ${selected.name} ${reviewDraft.rating}/5`)
    setReviewDraft({ rating: 5, comment: '' })
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand brand-button" type="button" onClick={() => routeTo('home')} aria-label="HunarHub home">
          <span className="brand-mark">H</span>
          <span>HunarHub</span>
        </button>
        <nav aria-label="Primary navigation">
          {navItems.map((item) => (
            <button className={activeView === item.view ? 'nav-active' : ''} key={item.view} type="button" onClick={() => routeTo(item.view)}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="session-actions">
          {currentUser ? (
            <>
              <span>{currentUser.name} · {currentUser.role}</span>
              <button className="ghost-button" type="button" onClick={logout}>Logout</button>
            </>
          ) : (
            <button className="ghost-button" type="button" onClick={() => routeTo('auth')}>Login / Register</button>
          )}
        </div>
      </header>

      {activeView === 'home' && (
        <>
          <section className="hero-section">
            <div className="hero-copy">
              <p className="eyebrow">Local skill. Digital reach.</p>
              <h1>Discover nearby makers, book trusted services, and buy handmade goods.</h1>
              <p>
                HunarHub turns local micro-entrepreneur discovery, service booking, product sales,
                verification, and feedback into one simple marketplace.
              </p>
              <div className="hero-actions">
                <button className="primary-button" type="button" onClick={() => routeTo('marketplace')}>Explore marketplace</button>
                <button className="secondary-button" type="button" onClick={() => routeTo('auth')}>Join HunarHub</button>
              </div>
            </div>
            <div className="hero-panel" aria-label="Platform highlights">
              <div className="stat-tile"><strong>{analytics.registeredEntrepreneurs}</strong><span>Entrepreneurs</span></div>
              <div className="stat-tile"><strong>{analytics.activeUsers}</strong><span>Active users</span></div>
              <div className="stat-tile"><strong>{analytics.conversion}</strong><span>Conversion</span></div>
              <div className="stat-tile"><strong>{analytics.satisfaction}</strong><span>Avg. rating</span></div>
            </div>
          </section>
          <section className="flow-band">
            {['Register or login', 'Find local talent', 'Book or buy', 'Vendor confirms', 'Track and review'].map((step, index) => (
              <article key={step}>
                <span>{index + 1}</span>
                <strong>{step}</strong>
              </article>
            ))}
          </section>
        </>
      )}

      {activeView === 'auth' && (
        <section className="auth-layout app-view">
          <div className="auth-copy">
            <p className="section-kicker">Secure access</p>
            <h2>Choose a role, then continue into the right workspace</h2>
            <p>Customers land in discovery, entrepreneurs land in operations, and admins land in verification and analytics.</p>
            <div className="demo-grid">
              {Object.entries(demoAccounts).map(([role, account]) => (
                <button key={role} type="button" onClick={() => updateAuthRole(role)}>
                  <strong>{role}</strong>
                  <span>{account.email}</span>
                  <span>{account.password}</span>
                </button>
              ))}
            </div>
          </div>
          <form className="auth-form" onSubmit={submitAuth}>
            <div className="segmented">
              <button className={authMode === 'login' ? 'active' : ''} type="button" onClick={() => setAuthMode('login')}>Login</button>
              <button className={authMode === 'register' ? 'active' : ''} type="button" onClick={() => setAuthMode('register')}>Register</button>
            </div>
            <div className="segmented">
              {['customer', 'entrepreneur', 'admin'].map((role) => (
                <button className={authRole === role ? 'active' : ''} disabled={authMode === 'register' && role === 'admin'} key={role} type="button" onClick={() => updateAuthRole(role)}>
                  {role}
                </button>
              ))}
            </div>
            {authMode === 'register' && <input value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} placeholder="Full name" required />}
            <input value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="Email" type="email" required />
            <input value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="Password" type="password" required />
            {authMode === 'register' && authRole === 'entrepreneur' && (
              <>
                <input value={authForm.businessName} onChange={(event) => setAuthForm({ ...authForm, businessName: event.target.value })} placeholder="Business name" />
                <select value={authForm.category} onChange={(event) => setAuthForm({ ...authForm, category: event.target.value })}>
                  {categories.filter((item) => item !== 'All').map((item) => <option key={item}>{item}</option>)}
                </select>
                <input value={authForm.location} onChange={(event) => setAuthForm({ ...authForm, location: event.target.value })} placeholder="Locality" />
              </>
            )}
            <button className="primary-button" type="submit">{authMode === 'login' ? 'Login' : 'Create account'}</button>
          </form>
        </section>
      )}

      {activeView === 'marketplace' && (
        <>
          <section className="filter-band">
            <div>
              <p className="section-kicker">Customer marketplace</p>
              <h2>Search, compare, book, and buy</h2>
            </div>
            <div className="filters" aria-label="Search and filters">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search skill, maker, or category" type="search" />
              <select value={location} onChange={(event) => setLocation(event.target.value)}>{locations.map((item) => <option key={item}>{item}</option>)}</select>
              <label>
                Up to Rs. {maxPrice}
                <input min="100" max="500" step="50" type="range" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
              </label>
            </div>
            <div className="category-tabs" role="list" aria-label="Skill categories">
              {categories.map((category) => (
                <button className={category === activeCategory ? 'active' : ''} key={category} onClick={() => setActiveCategory(category)} type="button">{category}</button>
              ))}
            </div>
          </section>

          <section className="market-grid">
            <div className="vendor-list" aria-label="Entrepreneur results">
              {filteredEntrepreneurs.map((item) => (
                <article className={selected.id === item.id ? 'vendor-card selected' : 'vendor-card'} key={item.id} onClick={() => { setSelected(item); setSelectedService('') }}>
                  <img src={item.image} alt={`${item.category} work by ${item.name}`} />
                  <div>
                    <div className="card-heading"><h3>{item.name}</h3><span>{item.rating || 'New'}</span></div>
                    <p>{item.category} in {item.location}</p>
                    <div className="chip-row">{item.skills.slice(0, 2).map((skill) => <span key={skill}>{skill}</span>)}</div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="profile-panel" aria-label="Selected entrepreneur profile">
              <img src={selected.image} alt={`${selected.owner} profile work`} />
              <div className="profile-header">
                <div>
                  <p className="section-kicker">{selected.category}</p>
                  <h2>{selected.name}</h2>
                  <p>{selected.owner} · {selected.location}</p>
                </div>
                <span className={selected.verified ? 'verified' : 'pending'}>{selected.verified ? 'Verified' : 'Review'}</span>
              </div>
              <p>{selected.experience}</p>
              <div className="detail-grid">
                <span>Starts at Rs. {selected.startingPrice}</span>
                <span>{selected.availability}</span>
                <span>{selected.rating || 'New'} customer rating</span>
              </div>
              <h3>Book a service</h3>
              <div className="action-list">{selected.services.map((service) => <button className={selectedService === service ? 'active-action' : ''} key={service} type="button" onClick={() => startBooking(service)}>{service}</button>)}</div>
              {selectedService && (
                <form className="inline-flow" onSubmit={confirmBooking}>
                  <strong>{selectedService}</strong>
                  <input value={preferredDate} onChange={(event) => setPreferredDate(event.target.value)} type="date" />
                  <button type="submit">Confirm request</button>
                </form>
              )}
              <form className="review-form" onSubmit={submitReview}>
                <h3>Ratings and feedback</h3>
                <select value={reviewDraft.rating} onChange={(event) => setReviewDraft({ ...reviewDraft, rating: event.target.value })}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select>
                <textarea value={reviewDraft.comment} onChange={(event) => setReviewDraft({ ...reviewDraft, comment: event.target.value })} placeholder="Write feedback after service or purchase" />
                <button type="submit">Submit review</button>
              </form>
            </aside>
          </section>

          <section className="section-band">
            <div><p className="section-kicker">Handmade product marketplace</p><h2>Products ready to order</h2></div>
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product.id}>
                  <p>{product.category}</p>
                  <h3>{product.name}</h3>
                  <span>{product.maker}</span>
                  <strong>Rs. {money.format(product.price)}</strong>
                  <span>{product.stock} in stock</span>
                  <button type="button" onClick={() => startCheckout(product)}>Buy now</button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {activeView === 'customer' && (
        <section className="workspace-grid app-view">
          <div className="workspace-panel">
            <p className="section-kicker">Customer account</p>
            <h2>Track requests and orders</h2>
            <div className="timeline">
              {[...customerRequests, ...customerOrders].map((item) => (
                <article key={item.id}>
                  <span>{item.id}</span>
                  <strong>{item.service || item.item}</strong>
                  <p>{item.vendor || item.customerName} · {normalizeStatus(item.status)}</p>
                </article>
              ))}
              {customerRequests.length + customerOrders.length === 0 && <p>No activity yet. Browse the marketplace to start.</p>}
            </div>
          </div>
          <div className="workspace-panel">
            <p className="section-kicker">Available products</p>
            <h2>Buy from local makers</h2>
            <div className="admin-list">
              {products.slice(0, 4).map((product) => (
                <button className="product-line" key={product.id} type="button" onClick={() => startCheckout(product)}>
                  <strong>{product.name}</strong>
                  <span>{product.maker} · Rs. {money.format(product.price)}</span>
                </button>
              ))}
              <button type="button" onClick={() => routeTo('marketplace')}>Continue shopping</button>
            </div>
          </div>
        </section>
      )}

      {activeView === 'entrepreneur' && (
        <section className="workspace-grid app-view">
          <div className="workspace-panel">
            <p className="section-kicker">Micro-entrepreneur dashboard</p>
            <h2>{ownEntrepreneur.name}</h2>
            <div className="dashboard-metrics">
              <span><strong>Rs. {money.format(vendorOrders.reduce((sum, order) => sum + order.total, 0))}</strong>Earnings</span>
              <span><strong>{ownRequests.length}</strong>Service requests</span>
              <span><strong>{ownProducts.length}</strong>Products listed</span>
            </div>
            <div className="category-tabs compact-tabs">
              {['requests', 'orders', 'profile'].map((tab) => <button className={vendorTab === tab ? 'active' : ''} key={tab} type="button" onClick={() => setVendorTab(tab)}>{tab}</button>)}
            </div>
            {vendorTab === 'requests' && (
              <div className="request-table">
                {ownRequests.map((request) => (
                  <div className="request-row status-row" key={request.id}>
                    <span>{request.id}</span><strong>{request.service}</strong><span>{normalizeStatus(request.status)}</span>
                    <div><button type="button" onClick={() => updateRequestStatus(request.id, 'confirmed')}>Accept</button><button type="button" onClick={() => updateRequestStatus(request.id, 'rejected')}>Reject</button></div>
                  </div>
                ))}
              </div>
            )}
            {vendorTab === 'orders' && (
              <div className="request-table">
                {vendorOrders.map((order) => (
                  <div className="request-row status-row" key={order.id}>
                    <span>{order.id}</span><strong>{order.item}</strong><span>{normalizeStatus(order.status)}</span>
                    <button type="button" onClick={() => updateOrderStatus(order.id, 'completed')}>Complete</button>
                  </div>
                ))}
              </div>
            )}
            {vendorTab === 'profile' && (
              <>
                <form className="management-form" onSubmit={saveProfile}>
                  <input value={profileDraft.name} onChange={(event) => setProfileDraft({ ...profileDraft, name: event.target.value })} placeholder="Business name" />
                  <input value={profileDraft.availability} onChange={(event) => setProfileDraft({ ...profileDraft, availability: event.target.value })} placeholder="Availability" />
                  <input value={profileDraft.startingPrice} onChange={(event) => setProfileDraft({ ...profileDraft, startingPrice: event.target.value })} type="number" placeholder="Starting price" />
                  <input value={profileDraft.service} onChange={(event) => setProfileDraft({ ...profileDraft, service: event.target.value })} placeholder="Add service" />
                  <button type="submit">Save profile</button>
                </form>
                <form className="management-form compact-form" onSubmit={addProduct}>
                  <input value={profileDraft.productName} onChange={(event) => setProfileDraft({ ...profileDraft, productName: event.target.value })} placeholder="Product name" />
                  <input value={profileDraft.productPrice} onChange={(event) => setProfileDraft({ ...profileDraft, productPrice: event.target.value })} type="number" placeholder="Price" />
                  <input value={profileDraft.productStock} onChange={(event) => setProfileDraft({ ...profileDraft, productStock: event.target.value })} type="number" placeholder="Stock" />
                  <button type="submit">Add product</button>
                </form>
              </>
            )}
          </div>
          <div className="workspace-panel">
            <p className="section-kicker">Public profile health</p>
            <h2>{ownEntrepreneur.verified ? 'Verified profile' : 'Awaiting verification'}</h2>
            <div className="admin-list">
              <span>{ownEntrepreneur.category}</span>
              <span>{ownEntrepreneur.location}</span>
              <span>{ownEntrepreneur.availability}</span>
              <span>{ownEntrepreneur.services.length} active services</span>
            </div>
          </div>
        </section>
      )}

      {activeView === 'admin' && (
        <section className="workspace-grid app-view">
          <div className="workspace-panel">
            <p className="section-kicker">Admin control center</p>
            <h2>Verify sellers and monitor platform health</h2>
            <div className="dashboard-metrics">
              <span><strong>{analytics.registeredEntrepreneurs}</strong>Entrepreneurs</span>
              <span><strong>{analytics.salesVolume}</strong>Products sold</span>
              <span><strong>Rs. {money.format(analytics.earnings)}</strong>Sales value</span>
              <span><strong>{pendingApprovals.length}</strong>Pending approvals</span>
            </div>
            <div className="request-table">
              {entrepreneurs.map((item) => (
                <div className="request-row status-row" key={item.id}>
                  <span>{item.category}</span><strong>{item.name}</strong><span>{item.verified ? 'Verified' : 'Pending'}</span>
                  <button type="button" disabled={item.verified} onClick={() => verifyEntrepreneur(item.id)}>Approve</button>
                </div>
              ))}
            </div>
          </div>
          <div className="workspace-panel">
            <p className="section-kicker">Operations</p>
            <h2>Disputes and categories</h2>
            <div className="admin-list">
              {categories.filter((item) => item !== 'All').map((item) => <span key={item}>{item}</span>)}
              <span>2 disputes awaiting response</span>
              <span>Performance target: under 3 seconds</span>
              <span>Manual fulfillment tracked by request status</span>
            </div>
          </div>
        </section>
      )}

      {cartItem && (
        <form className="checkout-panel" onSubmit={confirmCheckout}>
          <button className="close-button" type="button" onClick={() => setCartItem(null)}>Close</button>
          <p className="section-kicker">Checkout</p>
          <h2>{cartItem.name}</h2>
          <span>{cartItem.maker}</span>
          <strong>Rs. {money.format(cartItem.price)}</strong>
          <button type="submit">Confirm order</button>
        </form>
      )}

      {toast && <button className="toast" type="button" onClick={() => setToast('')} aria-label="Dismiss notification">{toast}</button>}
    </main>
  )
}

export default App
