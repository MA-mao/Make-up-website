import { useState, useEffect, useRef } from "react";
import './App.css';

// ── EmailJS — replace these 3 values after setup ─────────────────────────
const SVC  = 'YOUR_SERVICE_ID';
const TPL  = 'YOUR_TEMPLATE_ID';
const KEY  = 'YOUR_PUBLIC_KEY';
const OWNER = 'mahnoorahmed1412@gmail.com';

// ── Products ──────────────────────────────────────────────────────────────
const PRODUCTS = [
  { id:1,  img:'./product.jpeg',    cat:'MAKEUP',   name:'MAKE OVER Powerstay Glazed Lock Lip Pigment',         price:249 },
  { id:2,  img:'./product2.jpeg',   cat:'MAKEUP',   name:'MAKE OVER Powerstay 24H Matte Powder Foundation',      price:549 },
  { id:3,  img:'./product3.jpeg',   cat:'MAKEUP',   name:'MAKE OVER Powerstay 24H Weightless Liquid Foundation', price:349 },
  { id:4,  img:'./product1.jpeg',   cat:'SKINCARE', name:'Some By Mi Snail Truecica Miracle Repair Serum 50ml',  price:449 },
  { id:5,  img:'./lipstick.jpg',    cat:'MAKEUP',   name:'Moon Lipstick',      price:499 },
  { id:6,  img:'./blush.png',       cat:'MAKEUP',   name:'Moon Blush',         price:389 },
  { id:7,  img:'./highlighter.jpg', cat:'MAKEUP',   name:'Moon Highlighter',   price:599 },
  { id:8,  img:'./foundation.jpg',  cat:'MAKEUP',   name:'Moon Foundation',    price:699 },
  { id:9,  img:'./face powder.jpg', cat:'MAKEUP',   name:'Moon Face Powder',   price:359 },
  { id:10, img:'./face mist.jpg',   cat:'SKINCARE', name:'Moon Face Mist',     price:319 },
  { id:11, img:'./eye shadow.jpg',  cat:'MAKEUP',   name:'Moon Eye Shadow',    price:459 },
  { id:12, img:'./lip balm.jpg',    cat:'SKINCARE', name:'Moon Lip Balm',      price:159 },
  { id:13, img:'./lip pencil.jpg',  cat:'MAKEUP',   name:'Moon Lip Pencil',    price:199 },
  { id:14, img:'./mascara.jpg',     cat:'MAKEUP',   name:'Moon Mascara',       price:299 },
  { id:15, img:'./primer.jpg',      cat:'SKINCARE', name:'Moon Primer',        price:439 },
  { id:16, img:'./serum.jpg',       cat:'SKINCARE', name:'Moon Glow Serum',    price:639 },
];

// ── LocalStorage helpers ──────────────────────────────────────────────────
const getUsers    = ()    => JSON.parse(localStorage.getItem('mb_users') || '[]');
const saveUsers   = (arr) => localStorage.setItem('mb_users', JSON.stringify(arr));
const getLoggedIn = ()    => JSON.parse(localStorage.getItem('mb_user')  || 'null');
const setLoggedIn = (u)   => localStorage.setItem('mb_user', JSON.stringify(u));
const doLogout    = ()    => localStorage.removeItem('mb_user');

// ── Search Icon SVG ───────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg className="w-4 h-4 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

export default function App() {
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const [visible,    setVisible]    = useState(false);
  const [search,     setSearch]     = useState('');
  const [cart,       setCart]       = useState([]);
  const [cartOpen,   setCartOpen]   = useState(false);
  const [addedId,    setAddedId]    = useState(null);
  const [showAll,    setShowAll]    = useState(false);
  const [filter,     setFilter]     = useState('ALL');
  const [subEmail,   setSubEmail]   = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loginOpen,  setLoginOpen]  = useState(false);
  const [loginTab,   setLoginTab]   = useState('login');
  const [loginForm,  setLoginForm]  = useState({ name:'', email:'', password:'' });
  const [loginError, setLoginError] = useState('');
  const [user,       setUser]       = useState(getLoggedIn);
  const [toast,      setToast]      = useState('');
  const [ordered,    setOrdered]    = useState(false);
  const [placing,    setPlacing]    = useState(false);

  const productsRef = useRef(null);
  const skincareRef = useRef(null);
  const offersRef   = useRef(null);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    // Load EmailJS
    if (!document.getElementById('ejs')) {
      const s = Object.assign(document.createElement('script'), {
        id: 'ejs', src: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js'
      });
      s.onload = () => window.emailjs?.init(KEY);
      document.head.appendChild(s);
    }
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo    = (ref) => { ref?.current?.scrollIntoView({ behavior:'smooth' }); setMenuOpen(false); };
  const toast$  = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2800); };

  // Auth
  const handleAuth = () => {
    setLoginError('');
    const { name, email, password } = loginForm;
    if (!email || !password) return setLoginError('Fill all fields');
    if (loginTab === 'register') {
      if (!name) return setLoginError('Name required');
      const users = getUsers();
      if (users.find(u => u.email === email)) return setLoginError('Email already registered');
      const u = { name, email, password };
      saveUsers([...users, u]); setLoggedIn(u); setUser(u);
      setLoginOpen(false); setLoginForm({ name:'', email:'', password:'' });
      toast$(`✨ Welcome, ${name}!`);
    } else {
      const found = getUsers().find(u => u.email === email && u.password === password);
      if (!found) return setLoginError('Invalid email or password');
      setLoggedIn(found); setUser(found);
      setLoginOpen(false); setLoginForm({ name:'', email:'', password:'' });
      toast$(`✓ Welcome back, ${found.name}!`);
    }
  };

  const handleLogout = () => { doLogout(); setUser(null); setCart([]); toast$('Logged out'); };

  // Cart
  const addToCart = (p) => {
    if (!user) { setLoginOpen(true); toast$('Please login first'); return; }
    setCart(prev => {
      const ex = prev.find(i => i.id === p.id);
      return ex ? prev.map(i => i.id === p.id ? {...i, qty: i.qty+1} : i) : [...prev, {...p, qty:1}];
    });
    setAddedId(p.id); setTimeout(() => setAddedId(null), 1200);
    toast$(`✓ ${p.name.split(' ').slice(0,3).join(' ')} added!`);
  };
  const removeItem = (id) => setCart(prev => prev.filter(i => i.id !== id));
  const changeQty  = (id, d) => setCart(prev => prev.map(i => i.id===id ? {...i,qty:Math.max(1,i.qty+d)} : i));
  const cartTotal  = cart.reduce((s,i) => s + i.price * i.qty, 0);
  const cartCount  = cart.reduce((s,i) => s + i.qty, 0);

  // Checkout
  const checkout = async () => {
    if (!cart.length) return;
    setPlacing(true);
    const items = cart.map(i => `• ${i.name} x${i.qty} — PKR ${(i.price*i.qty).toLocaleString()}`).join('\n');
    try {
      await window.emailjs?.send(SVC, TPL, {
        to_email: OWNER, customer_name: user?.name || 'Guest',
        customer_email: user?.email || '', order_items: items,
        order_total: `PKR ${cartTotal.toLocaleString()}`,
      });
    } catch(e) { console.warn('EmailJS:', e); }
    setPlacing(false); setOrdered(true); setCart([]);
    setTimeout(() => { setOrdered(false); setCartOpen(false); }, 3500);
  };

  // Filter
  const base      = PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.cat.toLowerCase().includes(search.toLowerCase()));
  const filtered  = filter === 'ALL' ? base : base.filter(p => p.cat === filter);
  const displayed = (search || showAll) ? filtered : PRODUCTS.slice(0, 4);

  const NAV = [
    { label:'New',          ref:offersRef   },
    { label:'Skincare',     ref:skincareRef },
    { label:'Make Up',      ref:productsRef },
    { label:'Bodycare',     ref:skincareRef },
    { label:'Others',       ref:productsRef },
    { label:'Best Sellers', ref:productsRef },
  ];

  return (
    <>
    {/* ── Global Styles ── */}
    <style>{`
      @keyframes fadeUp   { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
      @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
      @keyframes shine    { from{background-position:-200% center} to{background-position:200% center} }
      @keyframes slideIn  { from{right:-420px} to{right:0} }
      @keyframes popIn    { from{opacity:0;transform:scale(.9)} to{opacity:1;transform:scale(1)} }
      @keyframes toastIn  { from{opacity:0;transform:translateX(-50%) translateY(20px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }

      .anim-fadeup  { animation: fadeUp  .6s ease both; }
      .anim-fadein  { animation: fadeIn  .5s ease both; }
      .anim-popin   { animation: popIn   .35s cubic-bezier(.34,1.56,.64,1) both; }

      .shine-text {
        background: linear-gradient(90deg,#9d174d,#ec4899,#be185d,#ec4899,#9d174d);
        background-size: 200% auto;
        -webkit-background-clip: text; background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: shine 3s linear infinite;
      }

      /* card hover lift */
      .prod-card { transition: transform .3s, box-shadow .3s; }
      .prod-card:hover { transform: translateY(-6px); box-shadow: 0 16px 40px rgba(190,24,93,.15); }
      .prod-card img { transition: transform .4s; }
      .prod-card:hover img { transform: scale(1.06); }

      /* nav underline */
      .nav-a { position:relative; transition:color .2s; }
      .nav-a::after { content:''; position:absolute; bottom:-2px; left:0; width:0; height:2px; background:#be185d; transition:width .3s; }
      .nav-a:hover::after { width:100%; }

      /* mobile menu */
      .mob-menu { max-height:0; overflow:hidden; transition:max-height .4s ease; }
      .mob-menu.open { max-height:480px; }

      /* cart drawer */
      .cart-drawer { position:fixed; top:0; right:-420px; width:min(400px,100vw); height:100%; background:white; z-index:101; transition:right .35s ease; box-shadow:-8px 0 40px rgba(0,0,0,.1); display:flex; flex-direction:column; }
      .cart-drawer.open { right:0; }

      /* feat card mobile */
      @media(max-width:640px) {
        .feat-card { flex-direction:column !important; }
        .feat-card img { width:100% !important; height:180px !important; }
      }

      /* btn hover */
      .btn-pink { transition: background .25s, transform .2s; }
      .btn-pink:hover { background:#9d174d !important; transform:scale(1.03); }

      .footer-a { transition:color .2s; cursor:pointer; }
      .footer-a:hover { color:#be185d !important; }
    `}</style>

    {/* Toast */}
    {toast && (
      <div className="fixed bottom-6 left-1/2 z-50 px-6 py-3 bg-pink-700 text-white text-sm font-semibold rounded-full shadow-lg whitespace-nowrap"
        style={{transform:'translateX(-50%)', animation:'toastIn .4s ease'}}>
        {toast}
      </div>
    )}

    {/* ── Cart Overlay ── */}
    {cartOpen && <div className="fixed inset-0 bg-black/50 z-[100]" onClick={() => setCartOpen(false)} />}

    {/* ── Cart Drawer ── */}
    <div className={`cart-drawer z-[101] ${cartOpen ? 'open' : ''}`}>
      <div className="flex items-center justify-between px-6 py-5 border-b border-pink-100">
        <h2 className="text-lg font-black text-pink-900">🛒 Cart ({cartCount})</h2>
        <button onClick={() => setCartOpen(false)} className="text-2xl text-gray-400 hover:text-pink-600 transition-colors leading-none">&times;</button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3">
        {ordered ? (
          <div className="text-center mt-16 anim-popin">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-black text-pink-800 mb-2">Order Placed!</h3>
            <p className="text-gray-500 text-sm">Thank you, {user?.name}! ✨</p>
          </div>
        ) : cart.length === 0 ? (
          <div className="text-center mt-16 text-gray-400">
            <div className="text-5xl mb-3">🛒</div>
            <p className="font-semibold">Cart is empty</p>
          </div>
        ) : cart.map(item => (
          <div key={item.id} className="flex gap-3 items-start bg-pink-50 rounded-2xl p-3 anim-fadein">
            <img src={item.img} alt={item.name} loading="lazy" className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-800 leading-snug">{item.name}</p>
              <p className="text-pink-700 font-black text-sm mt-1">PKR {(item.price*item.qty).toLocaleString()}</p>
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => changeQty(item.id,-1)} className="w-6 h-6 rounded-full bg-pink-200 text-pink-800 font-bold text-sm hover:bg-pink-300 transition-colors flex items-center justify-center">−</button>
                <span className="text-sm font-bold w-4 text-center">{item.qty}</span>
                <button onClick={() => changeQty(item.id,+1)} className="w-6 h-6 rounded-full bg-pink-200 text-pink-800 font-bold text-sm hover:bg-pink-300 transition-colors flex items-center justify-center">+</button>
              </div>
            </div>
            <button onClick={() => removeItem(item.id)} className="text-xl text-gray-300 hover:text-red-400 transition-colors leading-none">&times;</button>
          </div>
        ))}
      </div>

      {!ordered && cart.length > 0 && (
        <div className="px-6 py-5 border-t border-pink-100 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600 font-medium">Total</span>
            <span className="text-pink-800 font-black text-xl">PKR {cartTotal.toLocaleString()}</span>
          </div>
          <button onClick={checkout} disabled={placing}
            className="btn-pink w-full bg-pink-700 text-white py-3 rounded-full font-bold text-sm tracking-wide disabled:opacity-60">
            {placing ? 'Placing Order...' : 'CHECKOUT →'}
          </button>
          <button onClick={() => setCartOpen(false)}
            className="w-full border-2 border-pink-100 text-pink-600 py-2.5 rounded-full font-medium text-sm hover:bg-pink-50 transition-colors">
            Continue Shopping
          </button>
        </div>
      )}
    </div>

    {/* ── Login Modal ── */}
    {loginOpen && (
      <div className="fixed inset-0 bg-black/50 z-[110] flex items-center justify-content-center p-4" style={{justifyContent:'center'}}
        onClick={e => e.target === e.currentTarget && setLoginOpen(false)}>
        <div className="bg-white rounded-3xl p-8 w-full max-w-sm anim-popin">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-black text-pink-800">{loginTab==='login' ? 'Welcome Back 👋' : 'Join Moon Beauty ✨'}</h2>
            <button onClick={() => setLoginOpen(false)} className="text-2xl text-gray-400 hover:text-pink-600 transition-colors">&times;</button>
          </div>

          <div className="flex gap-1 bg-pink-50 rounded-full p-1 mb-6">
            {['login','register'].map(t => (
              <button key={t} onClick={() => { setLoginTab(t); setLoginError(''); }}
                className={`flex-1 py-2 rounded-full text-sm font-bold transition-all duration-300 ${loginTab===t ? 'bg-pink-700 text-white' : 'text-pink-600'}`}>
                {t === 'login' ? 'Login' : 'Register'}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {loginTab==='register' && (
              <input placeholder="Full Name" value={loginForm.name} onChange={e=>setLoginForm(f=>({...f,name:e.target.value}))}
                className="border-2 border-pink-100 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:border-pink-400" />
            )}
            <input type="email" placeholder="Email" value={loginForm.email} onChange={e=>setLoginForm(f=>({...f,email:e.target.value}))}
              className="border-2 border-pink-100 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:border-pink-400" />
            <input type="password" placeholder="Password" value={loginForm.password} onChange={e=>setLoginForm(f=>({...f,password:e.target.value}))}
              onKeyDown={e=>e.key==='Enter' && handleAuth()}
              className="border-2 border-pink-100 rounded-xl px-4 py-3 text-sm w-full focus:outline-none focus:border-pink-400" />
            {loginError && <p className="text-red-500 text-sm font-semibold">{loginError}</p>}
            <button onClick={handleAuth}
              className="btn-pink bg-pink-700 text-white rounded-full py-3 font-bold text-sm mt-1">
              {loginTab==='login' ? 'LOGIN' : 'CREATE ACCOUNT'}
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ══ PAGE ══════════════════════════════════════════════════════════ */}

    {/* Top Strip */}
    <div className="bg-pink-800 text-white text-xs py-2 overflow-hidden whitespace-nowrap">
      <style>{`@keyframes marquee{from{transform:translateX(100vw)}to{transform:translateX(-100%)}}.marquee{display:inline-block;animation:marquee 18s linear infinite;}`}</style>
      <span className="marquee tracking-wide">
        ✨ Welcome to Moon Beauty! &nbsp;&nbsp;&nbsp; 🚚 Free shipping on orders over PKR 2000 &nbsp;&nbsp;&nbsp; 💄 New arrivals every week! &nbsp;&nbsp;&nbsp; 🌙 Exclusive deals for members &nbsp;&nbsp;&nbsp; ✨ Welcome to Moon Beauty! &nbsp;&nbsp;&nbsp; 🚚 Free shipping on orders over PKR 2000 &nbsp;&nbsp;&nbsp;
      </span>
    </div>

    {/* ── NAVBAR ── */}
    <header className={`sticky top-0 z-50 bg-white border-b border-pink-100 transition-shadow duration-300 ${scrolled ? 'shadow-lg' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4 relative">

        {/* Logo */}
        <a href="#" className="flex-shrink-0 flex items-center">
          <img src="./logo.png" alt="logo" style={{width:'90px', height:'90px', objectFit:'contain', transform:'scale(1.3)', transformOrigin:'left center'}} />
        </a>

        {/* Center Nav — perfectly centered */}
        <nav className="hidden lg:flex items-center gap-5 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto z-0">
          {NAV.map(({ label, ref }) => (
            <a key={label} onClick={() => goTo(ref)}
              className="nav-a text-pink-800 font-semibold text-sm cursor-pointer">{label}</a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative hidden xl:block">
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
              className="border-2 border-pink-100 rounded-full py-2 pl-4 pr-9 text-sm w-36 focus:outline-none focus:border-pink-400 transition-all" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2"><SearchIcon /></span>
            {search && <button onClick={() => setSearch('')} className="absolute right-8 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-pink-500">✕</button>}
          </div>

          {/* Cart */}
          <button onClick={() => setCartOpen(true)}
            className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-pink-50 transition-colors">
            <svg className="w-5 h-5 text-pink-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-pink-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
          </button>

          {/* Login / User */}
          {user ? (
            <div className="hidden xl:flex items-center gap-1">
              <button onClick={handleLogout} title={`Logout ${user.name}`}
                className="flex items-center gap-1.5 text-xs text-pink-700 border border-pink-200 rounded-full px-3 py-1.5 hover:bg-pink-50 transition-all max-w-[110px]">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <span className="truncate font-semibold">{user.name.split(' ')[0]}</span>
              </button>
            </div>
          ) : (
            <button onClick={() => setLoginOpen(true)}
              className="hidden xl:flex w-10 h-10 items-center justify-center rounded-full hover:bg-pink-50 transition-colors">
              <svg className="w-5 h-5 text-pink-700" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
          )}

          {/* Hamburger */}
          <button onClick={() => setMenuOpen(v => !v)} className="lg:hidden w-10 h-10 flex flex-col gap-[5px] items-center justify-center rounded-full hover:bg-pink-50 transition-colors">
            <span className={`block w-5 h-0.5 bg-pink-800 rounded transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
            <span className={`block w-5 h-0.5 bg-pink-800 rounded transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`block w-5 h-0.5 bg-pink-800 rounded transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`mob-menu lg:hidden bg-pink-50 border-t border-pink-100 ${menuOpen ? 'open' : ''}`}>
        <div className="px-5 py-4 flex flex-col gap-2">
          <div className="relative mb-2">
            <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full border-2 border-pink-100 rounded-full py-2 pl-4 pr-9 text-sm focus:outline-none focus:border-pink-400" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2"><SearchIcon /></span>
          </div>
          {NAV.map(({ label, ref }) => (
            <a key={label} onClick={() => goTo(ref)}
              className="text-pink-800 font-semibold py-2.5 border-b border-pink-100 cursor-pointer hover:text-pink-600 transition-colors text-sm">
              {label}
            </a>
          ))}
          <button onClick={() => { setMenuOpen(false); user ? handleLogout() : setLoginOpen(true); }}
            className="mt-2 bg-pink-700 text-white rounded-full py-2.5 font-bold text-sm hover:bg-pink-900 transition-colors">
            {user ? `Logout (${user.name.split(' ')[0]})` : 'Login / Register'}
          </button>
        </div>
      </div>
    </header>

    {/* ── HERO ── */}
    <section className="relative overflow-hidden bg-pink-50">
      <img src="./bg2.jpeg" alt="bg" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-pink-50/40" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 flex items-end justify-between" style={{minHeight:'520px'}}>
        {/* Text */}
        <div className="pb-14 max-w-lg" style={{paddingTop:'60px'}}>
          <h2 className={`text-pink-800 font-black leading-tight mb-5 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
            style={{fontSize:'clamp(2.4rem, 5vw, 3.8rem)'}}>
            Make Your Make<br />Up Flawless.
          </h2>
          <p className={`text-pink-700 mb-8 leading-relaxed text-sm sm:text-base transition-all duration-700 delay-100 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            Beauty begins when you decide to be yourself.<br />
            Daneart Makeup Studio will assist you in giving a beautiful touch that will fill your happy day.
          </p>
          <div className={`flex gap-3 flex-wrap transition-all duration-700 delay-200 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <button onClick={() => goTo(productsRef)}
              className="btn-pink bg-pink-700 text-white px-7 py-3 rounded-full font-bold text-sm tracking-wide">
              SHOP NOW
            </button>
            <button onClick={() => goTo(skincareRef)}
              className="btn-pink border-2 border-pink-700 text-pink-700 px-7 py-3 rounded-full font-bold text-sm tracking-wide hover:bg-pink-700 hover:text-white">
              FIND TREATMENT
            </button>
          </div>
        </div>
        {/* Model — hidden on mobile */}
        <div className={`hidden md:block w-5/12 flex-shrink-0 self-end transition-all duration-700 delay-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <img src="./model.png" alt="model" className="w-full object-contain" style={{maxHeight:'480px'}} />
        </div>
      </div>
    </section>

    {/* ── PRODUCTS ── */}
    <section ref={productsRef} className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 mb-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-pink-900 mb-2">
              Best Sellers <span className="text-pink-300 text-4xl">/</span> New Arrivals
            </h1>
            <div className="h-1 w-20 bg-pink-300 rounded" />
          </div>
          <p className="shine-text font-black text-xl sm:text-3xl">DISCOVER THE UNSEEN POWER</p>
        </div>

        {/* Filter pills */}
        {(showAll || search) && (
          <div className="flex gap-2 flex-wrap mb-6 items-center">
            {['ALL','MAKEUP','SKINCARE'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border-2 border-pink-600 transition-all duration-200
                  ${filter===f ? 'bg-pink-600 text-white' : 'text-pink-600 hover:bg-pink-50'}`}>
                {f}
              </button>
            ))}
            {search && (
              <span className="text-sm text-pink-600 ml-1 flex items-center gap-1">
                "{search}" — {filtered.length} results
                <button onClick={() => setSearch('')} className="text-gray-400 hover:text-pink-500 ml-1">✕</button>
              </span>
            )}
          </div>
        )}

        {/* Grid — 2 col mobile, 4 col desktop */}
        {displayed.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-3">🔍</div>
            <p>No products for "<span className="text-pink-600">{search}</span>"</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {displayed.map((p, i) => (
              <div key={p.id} className="prod-card bg-pink-50 rounded-2xl overflow-hidden flex flex-col anim-fadeup"
                style={{animationDelay:`${i*60}ms`}}>
                <div className="overflow-hidden h-36 sm:h-44">
                  <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div className="p-3 flex flex-col flex-1">
                  <span className="text-[10px] tracking-widest text-pink-400 font-bold">{p.cat}</span>
                  <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mt-1 mb-3 leading-snug flex-1">{p.name}</h3>
                  <div className="flex items-center justify-between gap-1 mt-auto">
                    <span className="text-pink-700 font-black text-sm flex-shrink-0">PKR {p.price.toLocaleString()}</span>
                    <button onClick={() => addToCart(p)}
                      className={`text-[10px] sm:text-xs px-2 sm:px-3 py-1.5 rounded-full font-bold transition-all duration-300 flex-shrink-0 whitespace-nowrap
                        ${addedId===p.id ? 'bg-green-500 text-white scale-95' : 'bg-pink-600 hover:bg-pink-800 text-white'}`}>
                      {addedId===p.id ? '✓ Added!' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View All button */}
        {!search && (
          <div className="flex justify-center mt-10">
            <button onClick={() => { if(showAll){setShowAll(false);goTo(productsRef);}else{setShowAll(true);setFilter('ALL');setTimeout(()=>goTo(productsRef),50);}}}
              className="btn-pink bg-pink-600 text-white px-10 py-3 rounded-full font-bold text-sm tracking-wide">
              {showAll ? '← Show Less' : 'View All Products →'}
            </button>
          </div>
        )}
      </div>
    </section>

    {/* ── OFFERS ── */}
    <section ref={offersRef} className="pb-20">
      <div className="text-center mb-12 px-4">
        <h1 className="text-3xl sm:text-4xl font-black text-pink-800">Offers Tailored to You</h1>
        <p className="text-pink-600 mt-2 text-sm sm:text-base">Enjoy Special Deals on Your Beauty Must-Haves</p>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap gap-6">
        {[
          {img:'./lady.jpeg',  title:'Skincare for Oily Skin', tag:'SKINCARE'},
          {img:'./lady2.jpeg', title:'Best-Seller Lip Cream',  tag:'MAKEUP'},
        ].map((item, i) => (
          <div key={i} className="flex-1 min-w-[260px] text-center">
            <div className="prod-card rounded-2xl overflow-hidden h-64 sm:h-72">
              <img src={item.img} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mt-5 mb-2">{item.title}</h2>
            <p className="text-gray-500 text-sm mb-4">Explore skincare products that suit your needs</p>
            <button onClick={() => { setFilter(item.tag); setShowAll(true); setTimeout(()=>goTo(productsRef),50); }}
              className="btn-pink bg-pink-300 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-pink-800 transition-colors">
              Shop Now
            </button>
          </div>
        ))}
      </div>
    </section>

    {/* ── OUR FEATURING PRODUCTS ── */}
    <section ref={skincareRef} className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <h1 className="text-2xl sm:text-4xl font-black text-pink-800 tracking-widest uppercase">Our Featuring Products</h1>
          <p className="text-pink-600 mt-4 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Reveal your skin's natural glow with our expertly crafted skincare formula. Enriched with skin-loving ingredients, deeply nourishes, hydrates and protects leaving it soft, radiant and healthy every day.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            {img:'./skin.jpeg',  title:'Hydrating Creams',  desc:"Our hydrating creams provide deep and long-lasting moisture. They restore the skin's natural balance, improve softness, and enhance overall texture. With consistent use, the skin feels smoother throughout the day."},
            {img:'./skin1.jpeg', title:'Night Creams',      desc:"Night creams support the skin's natural repair process while you sleep. Rich formulas nourish tired skin, improve elasticity, and restore lost moisture. By morning, skin appears refreshed, revitalized and more radiant."},
            {img:'./skin2.jpeg', title:'Sun Creams',        desc:"Sunscreen is essential in any skincare routine, offering protection against UVA and UVB rays. Daily use prevents sun damage, premature aging, and dark spots while maintaining healthy even-toned skin."},
            {img:'./skin3.jpeg', title:'Anti-Aging Creams', desc:"Our anti-aging products reduce visible signs of aging like fine lines, wrinkles, and uneven skin tone. They improve skin firmness, boost elasticity, and support a youthful smooth appearance with regular use."},
          ].map((item, i) => (
            <div key={i} className="feat-card prod-card flex flex-row bg-white rounded-2xl overflow-hidden shadow-sm anim-fadeup"
              style={{animationDelay:`${i*80}ms`}}>
              <img src={item.img} alt={item.title} loading="lazy" decoding="async"
                className="w-44 sm:w-48 h-44 sm:h-48 object-cover flex-shrink-0" />
              <div className="p-5 sm:p-6 flex flex-col justify-center">
                <h2 className="font-bold text-lg sm:text-xl text-gray-900 mb-2">{item.title}</h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-3">{item.desc}</p>
                <button onClick={() => { setFilter('SKINCARE'); setShowAll(true); setTimeout(()=>goTo(productsRef),50); }}
                  className="text-pink-600 font-bold text-sm hover:text-pink-900 transition-colors text-left">
                  Shop Now →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── NEWSLETTER ── */}
    <section className="bg-[#F5F1EA] py-12 px-4">
      <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-6">
        <div className="flex-1 min-w-[220px]">
          <h2 className="font-black text-xl sm:text-2xl text-pink-800">Subscribe for the freshest beauty news ✨</h2>
          <p className="text-pink-600 text-sm mt-1">Get exclusive deals and new product alerts.</p>
        </div>
        <div className="flex-1 min-w-[260px]">
          {subscribed ? (
            <div className="bg-green-100 text-green-700 rounded-2xl px-5 py-4 font-semibold text-center anim-popin">
              🎉 Thank you for subscribing!
            </div>
          ) : (
            <div className="flex gap-2">
              <input type="email" placeholder="Email address" value={subEmail} onChange={e => setSubEmail(e.target.value)}
                onKeyDown={e => e.key==='Enter' && (subEmail.includes('@') ? (setSubscribed(true),toast$('🎉 Subscribed!')) : toast$('Invalid email'))}
                className="flex-1 border-2 border-pink-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-pink-500" />
              <button onClick={() => subEmail.includes('@') ? (setSubscribed(true),toast$('🎉 Subscribed!')) : toast$('Invalid email')}
                className="btn-pink bg-pink-700 text-white px-5 py-2.5 rounded-full font-bold text-sm whitespace-nowrap">
                Subscribe
              </button>
            </div>
          )}
        </div>
      </div>
    </section>

    {/* ── FOOTER ── */}
    <footer className="bg-white border-t border-pink-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-wrap gap-10">
        <div className="min-w-[180px]">
          <div className="flex items-center gap-3 mb-3">
            <img src="./logo.png" alt="logo" className="w-10 h-10 object-contain" />
            <span className="font-black text-lg text-pink-800">Moon Beauty</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed max-w-[200px]">Your trusted destination for beauty & skincare essentials.</p>
        </div>
        {[
          {title:'SHOP',    links:[['New Arrivals',offersRef],['Best Sellers',productsRef],['Skincare',skincareRef],['Makeup',productsRef]]},
          {title:'HELP',    links:[['Contact Us',null],['FAQs',null],['Track Order',null],['Returns',null]]},
          {title:'COMPANY', links:[['About Us',null],['Blog',null],['Careers',null],['Press',null]]},
        ].map(col => (
          <div key={col.title} className="flex-1 min-w-[110px]">
            <h2 className="font-black text-pink-800 text-[11px] tracking-widest mb-4">{col.title}</h2>
            <nav className="flex flex-col gap-3">
              {col.links.map(([label, ref]) => (
                <a key={label} onClick={() => ref && goTo(ref)} className="footer-a text-gray-400 text-sm">{label}</a>
              ))}
            </nav>
          </div>
        ))}
      </div>
      <div className="bg-pink-50 border-t border-pink-100 py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <p className="text-gray-400 text-xs">© 2025 Moon Beauty — All rights reserved</p>
          <div className="flex gap-5">
            <a className="footer-a text-gray-400 text-xs">Privacy Policy</a>
            <a className="footer-a text-gray-400 text-xs">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
    </>
  );
}