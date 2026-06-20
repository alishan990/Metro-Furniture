/**
 * Metro Furniture House — Local Data Store
 * All data stored in browser localStorage. No external database needed.
 */

// ─── ADMIN CREDENTIALS ─────────────────────────────────────────────────────
const ADMIN_EMAIL    = 'admin@metrofurniture.in';
const ADMIN_PASSWORD = 'Metro@2025';

// ─── WHATSAPP NUMBER ───────────────────────────────────────────────────────
const WHATSAPP_NUMBER = '919611155949';

// ─── STORAGE KEYS ──────────────────────────────────────────────────────────
const KEYS = {
  SESSION:      'mfh_session',
  PRODUCTS:     'mfh_products',
  CATEGORIES:   'mfh_categories',
  GALLERY:      'mfh_gallery',
  TESTIMONIALS: 'mfh_testimonials',
  BANNER:       'mfh_banner',
  OFFERS:       'mfh_offers',
  VIEWS:        'mfh_views',
  WA_CLICKS:    'mfh_wa_clicks',
  CALL_CLICKS:  'mfh_call_clicks',
  BOOKINGS:     'mfh_bookings',
};

// ─── HELPERS ───────────────────────────────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

function formatPrice(price) {
  if (!price) return 'Price on Request';
  return '₹' + Number(price).toLocaleString('en-IN');
}

function makeWhatsAppLink(productName) {
  const msg = `Hello Metro Furniture House,\n\nI am interested in ${productName}.\n\nPlease send price, dimensions, colors, availability, and delivery details.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function isVideoUrl(url) {
  if (!url) return false;
  return /\.(mp4|webm|mov|avi|mkv)/i.test(url);
}

function store(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function load(key, defaultValue = []) {
  const raw = localStorage.getItem(key);
  if (!raw) return defaultValue;
  try { return JSON.parse(raw); } catch { return defaultValue; }
}

// ─── FILE → BASE64 ─────────────────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = e => resolve(e.target.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── IMAGE COMPRESSION ─────────────────────────────────────────────────────
function compressImage(file, maxWidth = 1200, quality = 0.80) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ─── AUTH ───────────────────────────────────────────────────────────────────
function signIn(email, password) {
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const session = { email, loggedIn: true, ts: Date.now() };
    store(KEYS.SESSION, session);
    return session;
  }
  throw new Error('Invalid email or password.');
}

// ─── ANALYTICS ─────────────────────────────────────────────────────────────
function loadAnalyticsData() {
  return {
    views: load(KEYS.VIEWS, 0),
    wa: load(KEYS.WA_CLICKS, 0),
    calls: load(KEYS.CALL_CLICKS, 0),
    bookings: load(KEYS.BOOKINGS, 0),
  };
}

function trackPageView() {
  const v = load(KEYS.VIEWS, 0);
  store(KEYS.VIEWS, v + 1);
}

function trackWhatsAppClick() {
  const w = load(KEYS.WA_CLICKS, 0);
  store(KEYS.WA_CLICKS, w + 1);
}

function trackCallClick() {
  const c = load(KEYS.CALL_CLICKS, 0);
  store(KEYS.CALL_CLICKS, c + 1);
}

function trackBooking() {
  const b = load(KEYS.BOOKINGS, 0);
  store(KEYS.BOOKINGS, b + 1);
}

function clearAnalytics() {
  store(KEYS.VIEWS, 0);
  store(KEYS.WA_CLICKS, 0);
  store(KEYS.CALL_CLICKS, 0);
  store(KEYS.BOOKINGS, 0);
  try {
    const products = load(KEYS.PRODUCTS, []);
    products.forEach(p => { p.views = 0; });
    store(KEYS.PRODUCTS, products);
  } catch (e) {
    console.error("Error clearing product view counts", e);
  }
}

function signOut() {
  localStorage.removeItem(KEYS.SESSION);
}

function getSession() {
  const s = load(KEYS.SESSION, null);
  if (!s || !s.loggedIn) return null;
  if (Date.now() - s.ts > 7 * 24 * 60 * 60 * 1000) {
    localStorage.removeItem(KEYS.SESSION);
    return null;
  }
  return s;
}

function updatePassword(newPassword) {
  alert('To change your password:\n1. Open the file: js/store.js\n2. Find ADMIN_PASSWORD\n3. Change the value to your new password\n4. Save the file.');
}

// ─── CATEGORIES ─────────────────────────────────────────────────────────────
function getCategories() {
  return load(KEYS.CATEGORIES, []);
}

function createCategory(name, image_url = '') {
  const cats = getCategories();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const newCat = { 
    id: uid(), 
    name, 
    slug, 
    image_url: image_url || 'images/couch.png', 
    created_at: new Date().toISOString() 
  };
  cats.push(newCat);
  store(KEYS.CATEGORIES, cats);
  return newCat;
}

function updateCategory(id, name, image_url = '') {
  const cats = getCategories();
  const idx = cats.findIndex(c => c.id === id);
  if (idx === -1) throw new Error('Category not found');
  cats[idx].name = name;
  cats[idx].slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (image_url) {
    cats[idx].image_url = image_url;
  }
  cats[idx].updated_at = new Date().toISOString();
  store(KEYS.CATEGORIES, cats);
  return cats[idx];
}

function deleteCategory(id) {
  store(KEYS.CATEGORIES, getCategories().filter(c => c.id !== id));
}

// ─── PRODUCTS ───────────────────────────────────────────────────────────────
function getProducts(filters = {}) {
  let products = load(KEYS.PRODUCTS, []);
  const cats = getCategories();
  products = products.map(p => ({
    ...p,
    categories: cats.find(c => c.id === p.category_id) || null,
  }));
  if (filters.is_new_arrival === true) products = products.filter(p => p.is_new_arrival);
  if (filters.is_best_seller === true) products = products.filter(p => p.is_best_seller);
  if (filters.category_id) products = products.filter(p => p.category_id === filters.category_id);
  return products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function getProduct(id) {
  const cats = getCategories();
  const p = load(KEYS.PRODUCTS, []).find(p => p.id === id);
  if (!p) throw new Error('Product not found');
  return { ...p, categories: cats.find(c => c.id === p.category_id) || null };
}

function createProduct(payload) {
  const products = load(KEYS.PRODUCTS, []);
  const newProduct = { id: uid(), ...payload, created_at: new Date().toISOString() };
  products.push(newProduct);
  store(KEYS.PRODUCTS, products);
  return newProduct;
}

function updateProduct(id, payload) {
  const products = load(KEYS.PRODUCTS, []);
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) throw new Error('Product not found');
  products[idx] = { ...products[idx], ...payload, updated_at: new Date().toISOString() };
  store(KEYS.PRODUCTS, products);
  return products[idx];
}

function deleteProduct(id) {
  store(KEYS.PRODUCTS, load(KEYS.PRODUCTS, []).filter(p => p.id !== id));
}

// ─── HOMEPAGE BANNER ─────────────────────────────────────────────────────────
function getHomepageBanner() {
  return load(KEYS.BANNER, {
    title: 'Transform Your Home with Premium Furniture',
    subtitle: 'Discover stylish, durable, and affordable furniture crafted for modern living. Explore Hubballi\'s leading collection of sofas, beds, dining sets, modular units, and custom woodwork.',
    cta_text: 'Visit Showroom',
    cta_link: 'contact.html',
    image_url: 'images/sofa.png',
  });
}

function updateHomepageBanner(payload) {
  const existing = getHomepageBanner();
  const updated = { ...existing, ...payload, updated_at: new Date().toISOString() };
  store(KEYS.BANNER, updated);
  return updated;
}

// ─── SECTION COVER IMAGES ───────────────────────────────────────────────────
function getSectionCovers() {
  return load('mfh_section_covers', {
    why_choose_us: 'images/why-choose-us-img.jpg',
    footer_sofa: 'images/sofa.png'
  });
}

function updateSectionCovers(payload) {
  const existing = getSectionCovers();
  const updated = { ...existing, ...payload };
  store('mfh_section_covers', updated);
  return updated;
}

// ─── GALLERY ─────────────────────────────────────────────────────────────────
function getDeliveryGallery() {
  return load(KEYS.GALLERY, []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function addDeliveryPhoto(payload) {
  const gallery = load(KEYS.GALLERY, []);
  const item = { id: uid(), ...payload, created_at: new Date().toISOString() };
  gallery.push(item);
  store(KEYS.GALLERY, gallery);
  return item;
}

function deleteDeliveryPhoto(id) {
  store(KEYS.GALLERY, load(KEYS.GALLERY, []).filter(g => g.id !== id));
}

// ─── TESTIMONIALS ─────────────────────────────────────────────────────────────
function getTestimonials() {
  return load(KEYS.TESTIMONIALS, []).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function addTestimonial(payload) {
  const list = load(KEYS.TESTIMONIALS, []);
  const item = { id: uid(), ...payload, created_at: new Date().toISOString() };
  list.push(item);
  store(KEYS.TESTIMONIALS, list);
  return item;
}

function updateTestimonial(id, payload) {
  const list = load(KEYS.TESTIMONIALS, []);
  const idx = list.findIndex(t => t.id === id);
  if (idx === -1) throw new Error('Not found');
  list[idx] = { ...list[idx], ...payload };
  store(KEYS.TESTIMONIALS, list);
  return list[idx];
}

function deleteTestimonial(id) {
  store(KEYS.TESTIMONIALS, load(KEYS.TESTIMONIALS, []).filter(t => t.id !== id));
}

// ─── FILE UPLOAD (local) ─────────────────────────────────────────────────────
async function uploadFile(file, folder) {
  try {
    if (file.type.startsWith('image/')) {
      const base64 = await compressImage(file, 1200, 0.82);
      return base64;
    } else {
      const base64 = await fileToBase64(file);
      return base64;
    }
  } catch(e) {
    throw new Error('Could not read file: ' + e.message);
  }
}

// ─── SEED DATA ───────────────────────────────────────────────────────────────
const DEFAULT_CATEGORIES = [
  { id: 'cat-sofa', name: 'Sofa Sets', slug: 'sofa-sets', image_url: 'images/sofa.png', created_at: new Date().toISOString() },
  { id: 'cat-beds', name: 'Beds & Wardrobes', slug: 'beds-wardrobes', image_url: 'images/product-3.png', created_at: new Date().toISOString() },
  { id: 'cat-dining', name: 'Dining Tables', slug: 'dining-tables', image_url: 'images/bowl-2.png', created_at: new Date().toISOString() },
  { id: 'cat-office', name: 'Office Furniture', slug: 'office-furniture', image_url: 'images/product-2.png', created_at: new Date().toISOString() }
];

const DEFAULT_PRODUCTS = [
  {
    id: 'p1',
    name: 'Luxury Velvet Sofa Set',
    category_id: 'cat-sofa',
    price: '',
    image_url: 'images/sofa.png',
    description: 'Ergonomic seating with durable foam and premium velvet fabric.',
    is_new_arrival: true,
    is_best_seller: false,
    created_at: new Date(Date.now() - 100000).toISOString()
  },
  {
    id: 'p2',
    name: 'King Size Modular Bed',
    category_id: 'cat-beds',
    price: '',
    image_url: 'images/product-3.png',
    description: 'Comes with hydraulic storage and soft padded headrest styling.',
    is_new_arrival: false,
    is_best_seller: true,
    created_at: new Date(Date.now() - 200000).toISOString()
  },
  {
    id: 'p3',
    name: '6-Seater Marble Dining Set',
    category_id: 'cat-dining',
    price: '',
    image_url: 'images/bowl-3.png',
    description: 'Solid stone dining table paired with premium leatherette chairs.',
    is_new_arrival: false,
    is_best_seller: false,
    created_at: new Date(Date.now() - 300000).toISOString()
  },
  {
    id: 'p4',
    name: 'Ergonomic Office Chair',
    category_id: 'cat-office',
    price: '',
    image_url: 'images/product-2.png',
    description: 'Adjustable armrests, lumbar support, and synchro tilt mechanism.',
    is_new_arrival: false,
    is_best_seller: false,
    created_at: new Date(Date.now() - 400000).toISOString()
  },
  {
    id: 'p5',
    name: 'L-Shape Sectional Sofa',
    category_id: 'cat-sofa',
    price: '',
    image_url: 'images/product-1.png',
    description: 'Perfect for family rooms, upholstered in dirt-resistant fabrics.',
    is_new_arrival: false,
    is_best_seller: false,
    created_at: new Date(Date.now() - 500000).toISOString()
  },
  {
    id: 'p6',
    name: 'Modular Sliding Wardrobe',
    category_id: 'cat-beds',
    price: '',
    image_url: 'images/why-choose-us-img.jpg',
    description: 'Premium engineered wood with mirror sliding doors and internal lighting.',
    is_new_arrival: true,
    is_best_seller: false,
    created_at: new Date(Date.now() - 600000).toISOString()
  },
  {
    id: 'p7',
    name: 'Teak Wood Dining Table',
    category_id: 'cat-dining',
    price: '',
    image_url: 'images/bowl-2.png',
    description: 'Classic 4-Seater. Elegant grains of natural teakwood with cushioned dining chairs.',
    is_new_arrival: false,
    is_best_seller: true,
    created_at: new Date(Date.now() - 700000).toISOString()
  },
  {
    id: 'p8',
    name: 'Luxury Sofa Chair',
    category_id: 'cat-sofa',
    price: '',
    image_url: 'images/couch.png',
    description: 'Custom Accent. Upholstered in rich beige fabrics, featuring gold plated steel legs.',
    is_new_arrival: false,
    is_best_seller: false,
    created_at: new Date(Date.now() - 800000).toISOString()
  }
];

const DEFAULT_GALLERY_ITEMS = [
  {
    id: "d1",
    image_url: "images/img-grid-1.jpg",
    caption: "Luxury L-Shape Wooden Sofa Set delivered to customer home in Shirur Park, Hubballi.",
    type: "image",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "d2",
    image_url: "images/product-3.png",
    caption: "Teak wood King Bed with Hydraulic Storage completed and set up at Keshwapur showroom.",
    type: "image",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "d3",
    image_url: "images/img-grid-2.jpg",
    caption: "Custom 4-door modular sliding wardrobe with mirror glass delivered to Akshay Park.",
    type: "image",
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "d4",
    image_url: "images/img-grid-3.jpg",
    caption: "Italian design white marble dining table set with 6 chairs delivered in Vidyanagar.",
    type: "image",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "d5",
    image_url: "images/why-choose-us-img.jpg",
    caption: "Bespoke modern high-back accent chairs installed for a client study room in Gokul Road.",
    type: "image",
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "d6",
    image_url: "images/sofa.png",
    caption: "Royal Chesterfield Velvet Sofa Set delivered to our premium villa customer in Hubballi.",
    type: "image",
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  }
];

(function seed() {
  if (!localStorage.getItem(KEYS.CATEGORIES)) {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(DEFAULT_CATEGORIES));
  }
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
  }
  if (!localStorage.getItem(KEYS.GALLERY)) {
    localStorage.setItem(KEYS.GALLERY, JSON.stringify(DEFAULT_GALLERY_ITEMS));
  }
})();

function trackProductView(productId) {
  try {
    const products = load(KEYS.PRODUCTS, []);
    const idx = products.findIndex(p => p.id === productId);
    if (idx !== -1) {
      products[idx].views = (products[idx].views || 0) + 1;
      store(KEYS.PRODUCTS, products);
    }
  } catch (e) {
    console.error("Error tracking product view", e);
  }
}

function smartSearchProducts(query) {
  let products = getProducts();
  const q = query.toLowerCase().trim();
  if (!q) return products;
  
  // 1. Parse price constraint (e.g. "under 30000" or "below 30,000")
  const priceMatch = q.match(/(?:under|below|less than|max|within)\s*(?:₹|rs\.?)?\s*([0-9,]+)/i);
  let maxPrice = null;
  if (priceMatch) {
    maxPrice = parseFloat(priceMatch[1].replace(/,/g, ''));
  }
  
  // 2. Parse category indicators
  let targetCategoryId = null;
  const cats = getCategories();
  
  if (q.includes('sofa') || q.includes('couch') || q.includes('living') || q.includes('setee') || q.includes('lounge')) {
    const c = cats.find(x => x.slug.includes('sofa') || x.name.toLowerCase().includes('sofa'));
    if (c) targetCategoryId = c.id;
  } else if (q.includes('bed') || q.includes('wardrobe') || q.includes('bedroom') || q.includes('cupboard')) {
    const c = cats.find(x => x.slug.includes('bed') || x.name.toLowerCase().includes('bed') || x.slug.includes('wardrobe'));
    if (c) targetCategoryId = c.id;
  } else if (q.includes('dining') || q.includes('table') || q.includes('chair')) {
    // If it contains dining or table, prefer dining
    if (q.includes('dining') || q.includes('table')) {
      const c = cats.find(x => x.slug.includes('dining') || x.name.toLowerCase().includes('dining'));
      if (c) targetCategoryId = c.id;
    }
  } else if (q.includes('office') || q.includes('work') || q.includes('study') || q.includes('chair') || q.includes('desk')) {
    const c = cats.find(x => x.slug.includes('office') || x.name.toLowerCase().includes('office') || x.name.toLowerCase().includes('study'));
    if (c) targetCategoryId = c.id;
  }
  
  // 3. Filter products
  return products.filter(p => {
    // Category match
    if (targetCategoryId && p.category_id !== targetCategoryId) {
      return false;
    }
    
    // Price match (only if product has a price, else ignore price filter or treat empty price as inquiry)
    if (maxPrice && p.price) {
      const pPrice = parseFloat(p.price);
      if (!isNaN(pPrice) && pPrice > maxPrice) {
        return false;
      }
    }
    
    // Text search (search in name, description, category name)
    const cleanQ = q.replace(/(?:under|below|less than|max|within)\s*(?:₹|rs\.?)?\s*[0-9,]+/gi, '')
                     .replace(/[0-9]+/g, '')
                     .replace(/\s+/g, ' ').trim();
    
    if (cleanQ) {
      const keywords = cleanQ.split(' ').filter(k => k.length > 1);
      if (keywords.length > 0) {
        const pName = p.name.toLowerCase();
        const pDesc = (p.description || '').toLowerCase();
        const pCat = p.categories ? p.categories.name.toLowerCase() : '';
        // Check if any keyword matches
        return keywords.some(k => pName.includes(k) || pDesc.includes(k) || pCat.includes(k));
      }
    }
    
    return true;
  });
}

// ─── SHARED DYNAMIC UTILITIES ──────────────────────────────────────────────
function loadFestivalOffer() {
  const bar = document.getElementById('festival-promo-bar');
  if (!bar) return;
  
  const list = JSON.parse(localStorage.getItem('mfh_offers') || '[]');
  if (!list.length) {
    bar.style.display = 'none';
    return;
  }
  
  const latest = list[list.length - 1];
  if (latest.expiry) {
    const exp = new Date(latest.expiry);
    if (exp < new Date()) {
      bar.style.display = 'none';
      return;
    }
  }
  
  bar.style.cssText = `background: ${latest.color || '#3b5d50'}; color: #ffffff; text-align: center; padding: 10px 15px; font-size: 14px; font-weight: 600; position: relative; z-index: 1000; border-bottom: 1px solid rgba(255,255,255,0.15);`;
  bar.innerHTML = `
    <span class="promo-text"><i class="fa fa-bullhorn me-2"></i> <strong>${latest.title}</strong>: ${latest.desc}</span>
    ${latest.expiry ? `<span class="badge bg-danger ms-2" style="font-size:11px;">Expires: ${new Date(latest.expiry).toLocaleDateString('en-IN')}</span>` : ''}
  `;
  bar.style.display = 'block';
}

function parseCaption(caption) {
  let product = "Premium Furniture";
  let city = "Hubballi";
  
  if (caption) {
    const deliveryIndicators = [
      "delivered to customer home in", 
      "delivered to customer in", 
      "delivered to", 
      "delivered in", 
      "installed for a client study room in", 
      "set up at"
    ];
    for (let indicator of deliveryIndicators) {
      if (caption.toLowerCase().includes(indicator)) {
        const parts = caption.split(new RegExp(indicator, "i"));
        if (parts.length >= 2) {
          product = parts[0].trim();
          city = parts[1].trim().replace(/\.$/, ''); // remove trailing dot
          break;
        }
      }
    }
    if (product === "Premium Furniture") {
      product = caption;
    }
  }
  return { product, city };
}

function applySectionCovers() {
  try {
    const covers = getSectionCovers();
    
    // 1. Why Choose Us Image
    const whyChooseImg = document.getElementById('why-choose-us-img') || document.querySelector('.why-choose-section img') || document.querySelector('.img-wrap img');
    if (whyChooseImg && covers.why_choose_us) {
      whyChooseImg.src = covers.why_choose_us;
    }
    
    // 2. Footer Sofa Image
    const footerSofaImg = document.getElementById('footer-sofa-img') || document.querySelector('.sofa-img img');
    if (footerSofaImg && covers.footer_sofa) {
      footerSofaImg.src = covers.footer_sofa;
    }
    
    // 3. Homepage Hero Image & Text
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path === '/' || path.endsWith('index') || path.split('/').pop() === '') {
      const banner = getHomepageBanner();
      const heroImg = document.getElementById('hero-img') || document.querySelector('.hero-img-wrap img');
      if (heroImg && banner && banner.image_url) {
        heroImg.src = banner.image_url;
      }
      
      const heroTitle = document.getElementById('hero-title') || document.querySelector('.intro-excerpt h1');
      const heroSub = document.getElementById('hero-subtitle') || document.querySelector('.intro-excerpt p');
      const heroCta = document.getElementById('hero-cta-btn') || document.querySelector('.intro-excerpt a.btn-secondary');
      
      if (banner.title && heroTitle) {
        heroTitle.innerHTML = banner.title.includes('Premium Furniture') 
          ? banner.title.replace('Premium Furniture', '<span class="d-block text-primary">Premium Furniture</span>')
          : banner.title;
      }
      if (banner.subtitle && heroSub) {
        heroSub.textContent = banner.subtitle;
      }
      if (banner.cta_text && heroCta) {
        heroCta.textContent = banner.cta_text;
      }
      if (banner.cta_link && heroCta) {
        heroCta.href = banner.cta_link;
      }
    }
  } catch(e) {
    console.warn("Error applying section cover images", e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  applySectionCovers();
});
