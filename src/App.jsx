import { useMemo, useState } from 'react'

const initialProducts = [
  { id: 1, name: 'Essential Oversized Hoodie', category: 'Hoodies', price: 1299, color: 'Jet Black', sizes: ['S','M','L','XL','XXL'], stock: 20, image: '', tag: 'BESTSELLER' },
  { id: 2, name: 'Classic Everyday T-Shirt', category: 'T-Shirts', price: 599, color: 'Off White', sizes: ['S','M','L','XL','XXL'], stock: 30, image: '', tag: 'NEW DROP' },
  { id: 3, name: 'Minimal Streetwear Hoodie', category: 'Hoodies', price: 1499, color: 'Stone Grey', sizes: ['S','M','L','XL','XXL'], stock: 12, image: '', tag: '' },
  { id: 4, name: 'Premium Cotton T-Shirt', category: 'T-Shirts', price: 699, color: 'Midnight Blue', sizes: ['S','M','L','XL','XXL'], stock: 25, image: '', tag: '' },
]

const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

function App() {
  const [products, setProducts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('simu-products')) || initialProducts } catch { return initialProducts }
  })
  const [cart, setCart] = useState([])
  const [category, setCategory] = useState('All')
  const [view, setView] = useState('shop')
  const [adminOpen, setAdminOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name:'', category:'Hoodies', price:'', color:'', sizes:'S, M, L, XL, XXL', stock:'', image:'' })
  const [notice, setNotice] = useState('')
  const [mobileMenu, setMobileMenu] = useState(false)
  const shown = useMemo(() => category === 'All' ? products : products.filter(p => p.category === category), [products, category])
  const count = cart.reduce((n, item) => n + item.qty, 0)
  const total = cart.reduce((n, item) => n + item.price * item.qty, 0)

  function saveProducts(next) { setProducts(next); localStorage.setItem('simu-products', JSON.stringify(next)) }
  function addToCart(product) {
    if (product.stock < 1) return setNotice('This item is currently out of stock.')
    setCart(old => old.some(x => x.id === product.id) ? old.map(x => x.id === product.id ? {...x, qty: Math.min(x.qty + 1, product.stock)} : x) : [...old, {...product, qty:1}])
    setNotice('Added to your bag')
    setTimeout(() => setNotice(''), 1800)
  }
  function saveProduct(e) {
    e.preventDefault()
    const item = {...form, id: editing?.id || Date.now(), price:Number(form.price), stock:Number(form.stock), sizes:form.sizes.split(',').map(s => s.trim()).filter(Boolean)}
    saveProducts(editing ? products.map(p => p.id === editing.id ? item : p) : [item, ...products])
    setEditing(null); setForm({name:'',category:'Hoodies',price:'',color:'',sizes:'S, M, L, XL, XXL',stock:'',image:''})
    setNotice('Product saved')
  }
  function editProduct(p) { setEditing(p); setForm({...p, sizes:p.sizes.join(', ')}) }
  function removeProduct(id) { saveProducts(products.filter(p => p.id !== id)) }

  return <div className="site-shell">
    <div className="announcement">COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹1,999</div>
    <header className="header">
      <button className="menu-btn" onClick={() => setMobileMenu(!mobileMenu)}>☰</button>
      <a className="wordmark" href="#" onClick={() => {setView('shop');setAdminOpen(false)}}>SIMU<span> COLLECTIONS</span></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}>
        <button onClick={() => {setCategory('All');setView('shop');setAdminOpen(false)}}>SHOP ALL</button>
        <button onClick={() => {setCategory('Hoodies');setView('shop');setAdminOpen(false)}}>HOODIES</button>
        <button onClick={() => {setCategory('T-Shirts');setView('shop');setAdminOpen(false)}}>T-SHIRTS</button>
      </nav>
      <div className="header-actions"><button onClick={() => setAdminOpen(!adminOpen)}>ADMIN</button><button className="bag" onClick={() => setView(view === 'cart' ? 'shop' : 'cart')}>BAG ({count})</button></div>
    </header>

    {adminOpen ? <main className="admin-wrap">
      <div className="admin-heading"><div><p className="eyebrow">STORE MANAGEMENT</p><h1>Product studio</h1><p className="muted">Add and manage your catalogue. Changes are saved in this browser for this prototype.</p></div><button className="outline-btn" onClick={() => {setAdminOpen(false);setView('shop')}}>VIEW STORE ↗</button></div>
      <div className="admin-grid">
        <form className="panel product-form" onSubmit={saveProduct}>
          <h2>{editing ? 'Edit product' : 'Add a product'}</h2>
          <label>Product name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Oversized Hoodie"/></label>
          <div className="two"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Hoodies</option><option>T-Shirts</option></select></label><label>Price (₹)<input required type="number" min="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label></div>
          <div className="two"><label>Colour<input required value={form.color} onChange={e=>setForm({...form,color:e.target.value})} placeholder="Black"/></label><label>Quantity<input required type="number" min="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label></div>
          <label>Sizes (comma separated)<input value={form.sizes} onChange={e=>setForm({...form,sizes:e.target.value})}/></label>
          <label>Product photo URL<input value={form.image} onChange={e=>setForm({...form,image:e.target.value})} placeholder="Paste an image URL (optional)"/></label>
          <div className="form-actions"><button className="primary-btn">{editing ? 'UPDATE PRODUCT' : 'SAVE PRODUCT'}</button>{editing && <button type="button" className="outline-btn" onClick={()=>{setEditing(null);setForm({name:'',category:'Hoodies',price:'',color:'',sizes:'S, M, L, XL, XXL',stock:'',image:''})}}>CANCEL</button>}</div>
        </form>
        <section className="panel inventory"><div className="inventory-head"><h2>Inventory</h2><span>{products.length} products</span></div>
          {products.map(p=><div className="inventory-row" key={p.id}><div className="mini-thumb">{p.image ? <img src={p.image} alt=""/> : 'SC'}</div><div className="inventory-info"><b>{p.name}</b><small>{p.category} · {p.color} · {money(p.price)}</small></div><span className={p.stock ? 'stock' : 'stock zero'}>{p.stock} left</span><button onClick={()=>editProduct(p)}>EDIT</button><button onClick={()=>removeProduct(p.id)}>×</button></div>)}
        </section>
      </div>
      <p className="admin-warning">Prototype note: this admin currently stores products in your browser only. We will connect secure Cloudflare database storage before launch.</p>
    </main> : view === 'cart' ? <main className="cart-page"><p className="eyebrow">YOUR SELECTION</p><h1>Your bag</h1>{cart.length===0 ? <p className="muted">Your bag is currently empty.</p> : <><div className="cart-list">{cart.map(p=><div className="cart-row" key={p.id}><div className="cart-thumb">{p.image?<img src={p.image} alt=""/>:'SC'}</div><div className="cart-info"><b>{p.name}</b><small>{p.color} · {p.sizes[0]}–{p.sizes[p.sizes.length-1]}</small><strong>{money(p.price)}</strong></div><div className="qty"><button onClick={()=>setCart(cart.filter(x=>x.id!==p.id).concat(p.qty>1?{...p,qty:p.qty-1}:[]))}>−</button>{p.qty}<button onClick={()=>setCart(cart.map(x=>x.id===p.id?{...x,qty:Math.min(x.qty+1,p.stock)}:x))}>+</button></div></div>)}</div><div className="cart-total"><span>Subtotal</span><b>{money(total)}</b></div><p className="muted">Shipping and taxes calculated at checkout.</p><button className="primary-btn full" onClick={()=>setNotice('Online checkout will be enabled after payment gateway setup.')}>PROCEED TO CHECKOUT</button></>}</main> : <>
      <section className="hero"><div className="hero-copy"><p className="eyebrow">THE EVERYDAY EDIT · 001</p><h1>Wear your<br/><em>own story.</em></h1><p>Everyday essentials. Uncomplicated style.<br/>Made to move with you.</p><button className="hero-cta" onClick={()=>document.getElementById('shop').scrollIntoView({behavior:'smooth'})}>EXPLORE THE COLLECTION <span>↘</span></button></div><div className="hero-art"><div className="art-circle"></div><div className="art-label">SIMU<br/>STUDIO<br/><small>EST. 2026</small></div><div className="art-caption">LESS NOISE. MORE STYLE.</div></div></section>
      <section className="shop-section" id="shop"><div className="section-top"><div><p className="eyebrow">CURATED FOR EVERY DAY</p><h2>The collection</h2></div><div className="filters">{['All','Hoodies','T-Shirts'].map(c=><button className={category===c?'active':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div></div>
        <div className="product-grid">{shown.map(p=><article className="product-card" key={p.id}><div className="product-image">{p.image?<img src={p.image} alt={p.name}/>:<div className="placeholder"><span>SIMU</span><small>{p.category.toUpperCase()}</small></div>}{p.tag&&<span className="tag">{p.tag}</span>}<button className="quick-add" onClick={()=>addToCart(p)}>＋ QUICK ADD</button></div><div className="product-meta"><div><h3>{p.name}</h3><p>{p.color} · {p.sizes.join(' / ')}</p></div><b>{money(p.price)}</b></div><small className={p.stock?'availability':'availability sold'}>{p.stock?'IN STOCK':'SOLD OUT'}</small></article>)}</div>
      </section>
      </>}
    <footer><a className="wordmark footer-mark" href="#">SIMU<span> COLLECTIONS</span></a><p>EVERYDAY STYLE, ELEVATED.</p><small>© 2026 SIMU COLLECTIONS. ALL RIGHTS RESERVED.</small><button onClick={()=>setAdminOpen(true)}>STORE ADMIN</button></footer>
    {notice && <div className="toast">{notice}</div>}
  </div>
}

export default App
