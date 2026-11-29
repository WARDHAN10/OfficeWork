import { FormEvent, useEffect, useState } from "react";
import { Link, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { api } from "./api";
import type { Category, Enquiry, Product } from "./types";

function Icon({ name, size = 20 }: { name: "search" | "arrow" | "menu" | "close" | "spark"; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
    arrow: <><path d="M4 12h15" /><path d="m13 5 7 7-7 7" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    spark: <><path d="m12 3 1.6 6.4L20 11l-6.4 1.6L12 19l-1.6-6.4L4 11l6.4-1.6L12 3Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`product-image ${className}`}>
      {!failed ? <img src={product.image} alt={product.title} loading="lazy" onError={() => setFailed(true)} /> : <div className="image-fallback"><span>{product.category}</span><Icon name="spark" size={30} /></div>}
    </div>
  );
}

function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  return (
    <Link to={`/product/${product.id}`} className="product-card" style={{ animationDelay: `${index * 55}ms` }}>
      <div className="product-card-media">
        <ProductImage product={product} />
        {index === 0 && <span className="product-badge">The edit</span>}
        <span className="quick-view">View piece <Icon name="arrow" size={15} /></span>
      </div>
      <div className="product-meta"><span>{product.category}</span><span className="rating">★ {product.rating.rate.toFixed(1)}</span></div>
      <h3>{product.title}</h3>
      <p className="price">${product.price.toFixed(2)}</p>
    </Link>
  );
}

function Header({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const clean = query.trim();
    navigate(clean ? `/search?q=${encodeURIComponent(clean)}` : "/");
    setMenuOpen(false);
  };
  return (
    <>
      <div className="announcement"><span>Good things, thoughtfully chosen.</span><span className="announcement-right">Complimentary delivery on orders over $100 <span>✳</span></span></div>
      <header className="site-header">
        <button className="mobile-menu icon-button" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? "close" : "menu"} /></button>
        <Link to="/" className="wordmark" aria-label="Goodhouse home"><span className="wordmark-icon">g<span>.</span></span><span>goodhouse</span></Link>
        <nav className={`main-nav ${menuOpen ? "open" : ""}`} aria-label="Shop by category">
          <Link to="/" onClick={() => setMenuOpen(false)}>The edit</Link>
          {categories.slice(0, 4).map((category) => <Link key={category.slug} to={`/category/${encodeURIComponent(category.slug)}`} onClick={() => setMenuOpen(false)}>{category.label}</Link>)}
        </nav>
        <form className="header-search" onSubmit={submit} role="search">
          <Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find something lovely" aria-label="Search products" /><button type="submit" aria-label="Submit search"><Icon name="arrow" size={17} /></button>
        </form>
        <a href="#our-kind-of-good" className="header-note">A considered way to shop <span>✳</span></a>
      </header>
    </>
  );
}

function Footer() {
  return <footer className="site-footer"><div className="footer-top"><Link to="/" className="wordmark footer-brand"><span className="wordmark-icon">g<span>.</span></span><span>goodhouse</span></Link><p>Make room for the little things<br />that make a home.</p><div className="footer-links"><Link to="/">Shop the edit</Link><Link to="/search?q=home">Find your favorite</Link>{import.meta.env.DEV && <Link to="/sales-inbox">Sales inbox <span className="dev-pill">demo</span></Link>}</div></div><div className="footer-bottom"><span>© 2026 Goodhouse Studio</span><span>Made for everyday living <span className="olive">✳</span></span></div></footer>;
}

function PageState({ message = "Gathering the good things…", error = false }: { message?: string; error?: boolean }) {
  return <div className={`page-state ${error ? "error-state" : ""}`}><span className="state-mark">{error ? "!" : "✳"}</span><p>{message}</p>{error && <button className="text-button" onClick={() => window.location.reload()}>Try again <Icon name="arrow" size={15} /></button>}</div>;
}

function HomePage({ categories }: { categories: Category[] }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { api.featured().then((data) => setProducts(data.products)).catch(() => setError(true)); }, []);
  if (!products && !error) return <PageState />;
  if (error) return <PageState error message="Our shelves are taking a moment. Please try again." />;
  const featured = products ?? [];
  const hero = featured[0];
  return <main>
    <section className="hero-shell"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-mark">✳</span> A little more considered</div><h1>Thoughtful things<br />for <em>everyday</em> living.</h1><p>Pieces with purpose. Objects that make the ordinary feel a little more special.</p><Link to="#the-edit" className="button button-dark">Explore the edit <Icon name="arrow" size={17} /></Link><div className="hero-note"><span className="hero-note-line" /> Considered finds, picked for you</div></div>
      <div className="hero-visual"><div className="hero-photo-wrap">{hero && <ProductImage product={hero} className="hero-photo" />}<div className="hero-art-shape" /><div className="hero-card"><span className="hero-card-label">A GOODHOUSE FAVORITE</span><div className="hero-card-product">{hero?.title ?? "The everyday essential"}</div><div className="hero-card-bottom"><span>{hero ? `$${hero.price.toFixed(2)}` : "Made for your home"}</span><span className="hero-card-star">★ {hero?.rating.rate.toFixed(1) ?? "4.9"}</span></div></div></div><span className="hero-caption">Good living starts with the details.</span><div className="hero-stamp"><span>FOUND<br />WITH<br />CARE</span><Icon name="spark" size={19} /></div></div>
    </section>
    <section className="category-strip"><div className="strip-heading"><span>Take a look around</span><span className="strip-line" /></div><div className="category-chips">{categories.map((category, i) => <Link key={category.slug} to={`/category/${encodeURIComponent(category.slug)}`} className={`category-chip chip-${i % 4}`}><span>{category.label}</span><Icon name="arrow" size={15} /></Link>)}</div></section>
    <section className="section product-section" id="the-edit"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-mark">✳</span> The goodhouse edit</div><h2>Selected for <em>you.</em></h2><p>Our most-loved pieces, picked for their everyday magic.</p></div><Link to="/search?q=" className="text-button">See the whole collection <Icon name="arrow" size={16} /></Link></div><div className="product-grid">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div></section>
    <section className="promise-band" id="our-kind-of-good"><div className="promise-icon"><Icon name="spark" size={27} /></div><div><span className="eyebrow">Our kind of good</span><h2>Better things, <em>better days.</em></h2></div><p>We believe a home is made in the small moments — and the useful, lovely things around them.</p><a href="#the-edit" className="round-link" aria-label="Explore the edit"><Icon name="arrow" /></a></section>
  </main>;
}

function CollectionPage({ mode }: { mode: "category" | "search" }) {
  const { slug = "" } = useParams();
  const [searchParams] = useSearchParams();
  const search = searchParams.get("q")?.trim() ?? "";
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    setProducts(null); setError(false);
    api.products(mode === "category" ? { category: slug } : { q: search }).then((data) => setProducts(data.products)).catch(() => setError(true));
  }, [mode, slug, search]);
  if (!products && !error) return <PageState />;
  if (error) return <PageState error message="We couldn't load these pieces right now." />;
  const list = products ?? [];
  const title = mode === "search" ? (search ? `For “${search}”` : "The whole collection") : slug.replaceAll("-", " ");
  const featured = list.slice(0, Math.min(5, list.length));
  const more = list.slice(featured.length);
  return <main className="collection-page"><div className="collection-intro"><div className="eyebrow"><Link to="/">Goodhouse</Link><span>/</span>{mode === "search" ? "Search" : "The collection"}</div><h1>{mode === "search" ? <>{title}</> : <>{title.split(" ").map((word, i) => <span key={`${word}-${i}`}>{i === 0 ? word : ` ${word}`}</span>)}</>}</h1><p>{mode === "search" ? `${list.length} ${list.length === 1 ? "piece" : "pieces"} found in the collection` : "Thoughtful finds for the details of everyday living."}</p></div>
    {mode === "category" && <div className="collection-tabs"><Link to="/">All pieces</Link><span className="active-tab">{title}</span></div>}
    {list.length ? <><section className="section collection-section"><div className="section-heading compact-heading"><div><div className="eyebrow"><span className="eyebrow-mark">✳</span> {mode === "category" ? "Most loved" : "A good match"}</div><h2>{mode === "category" ? "The favorites" : "Worth a closer look."}</h2></div><span className="result-count">01 — {String(featured.length).padStart(2, "0")}</span></div><div className="product-grid">{featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div></section>
      {more.length > 0 && <section className="section collection-section extra-section"><div className="section-heading compact-heading"><div><div className="eyebrow">More good things</div><h2>Keep looking.</h2></div><span className="result-count">{String(featured.length + 1).padStart(2, "0")} — {String(list.length).padStart(2, "0")}</span></div><div className="product-grid">{more.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div></section>}</> : <div className="empty-state"><span>✳</span><h2>Nothing on this shelf yet.</h2><p>{mode === "search" ? "Try another search and we’ll take another look." : "There are no pieces in this collection just yet."}</p><Link to="/" className="button button-dark">Back to the edit <Icon name="arrow" size={16} /></Link></div>}
    </main>;
}

function ProductPage() {
  const { id = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState(false);
  const [enquiring, setEnquiring] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  useEffect(() => { setProduct(null); setError(false); api.product(id).then((data) => setProduct(data.product)).catch(() => setError(true)); }, [id]);
  if (!product && !error) return <PageState />;
  if (error || !product) return <PageState error message="We couldn't find that piece." />;
  const sendEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSending(true); setFormError("");
    const form = new FormData(event.currentTarget);
    try {
      await api.enquire({ productId: product.id, name: String(form.get("name")), email: String(form.get("email")), phone: String(form.get("phone") || ""), message: String(form.get("message") || "") });
      setSent(true); setEnquiring(false);
    } catch (e) { setFormError(e instanceof Error ? e.message : "We couldn't send your enquiry. Please try again."); }
    finally { setSending(false); }
  };
  return <main className="product-page"><div className="breadcrumb"><Link to="/">Goodhouse</Link><span>/</span><Link to={`/category/${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span><span>{product.title}</span></div><div className="product-detail"><div className="product-detail-image"><ProductImage product={product} /><span className="image-index">GH / {String(product.id).padStart(2, "0")}</span></div><div className="product-detail-copy"><div className="eyebrow"><span className="eyebrow-mark">✳</span> A goodhouse find</div><h1>{product.title}</h1><div className="detail-rating"><span>★ {product.rating.rate.toFixed(1)}</span><span>{product.rating.count} thoughtful reviews</span></div><div className="detail-price">${product.price.toFixed(2)}</div><p className="detail-description">{product.description}</p><div className="detail-note"><span>✳</span><span>A considered piece for everyday living — selected to bring a little more joy to your home.</span></div>
      {sent ? <div className="success-panel"><span className="success-mark">✓</span><div><strong>Thank you. We’ve got your note.</strong><p>Our team will be in touch about {product.title} soon.</p></div></div> : <button className="button button-dark enquire-button" onClick={() => setEnquiring(true)}>Enquire about this piece <Icon name="arrow" size={17} /></button>}
      <div className="detail-footnote"><span>✳</span> Made for the moments that make a home.</div></div></div>
      {enquiring && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setEnquiring(false); }}><section className="enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enquiry-title"><button className="modal-close icon-button" onClick={() => setEnquiring(false)} aria-label="Close enquiry form"><Icon name="close" /></button>{sent ? <div className="modal-success"><span>✳</span><h2>Thank you.</h2><p>Your note is on its way to our team.</p></div> : <><div className="eyebrow"><span className="eyebrow-mark">✳</span> Let's make it yours</div><h2 id="enquiry-title">Tell us a little<br /><em>about you.</em></h2><p className="modal-product">Enquiring about <strong>{product.title}</strong></p><form className="enquiry-form" onSubmit={sendEnquiry}><label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Name" /></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label><label>Phone <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="Your number" /></label><label>Anything you'd like us to know? <span>(optional)</span><textarea name="message" rows={3} maxLength={1000} placeholder="Tell us what's on your mind" /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<button className="button button-dark" type="submit" disabled={sending}>{sending ? "Sending your note…" : "Send my enquiry"}<Icon name="arrow" size={17} /></button><small>We'll only use your details to reply to this enquiry.</small></form></>}</section></div>}
    </main>;
}

function SalesInboxPage() {
  const [messages, setMessages] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { api.outbox().then((data) => setMessages(data.messages)).catch(() => setError(true)); }, []);
  return <main className="inbox-page"><div className="collection-intro"><div className="eyebrow"><Link to="/">Goodhouse</Link><span>/</span>Local demo</div><h1>Sales <em>inbox.</em></h1><p>Enquiries captured by the local email provider appear here.</p></div>{error ? <PageState error message="The local demo inbox is available in development mode." /> : !messages ? <PageState /> : messages.length === 0 ? <div className="empty-state"><span>✳</span><h2>Your inbox is clear.</h2><p>Send a product enquiry to see the message arrive here.</p><Link to="/" className="button button-dark">Browse the edit <Icon name="arrow" size={16} /></Link></div> : <div className="inbox-list">{messages.map((message) => <article className="inbox-message" key={message.id}><div className="inbox-message-head"><span>NEW ENQUIRY</span><time>{new Date(message.createdAt).toLocaleString()}</time></div><h2>{message.subject}</h2><p>{message.text}</p><span className="inbox-to">To: {message.to}</span></article>)}</div>}</main>;
}

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => { api.categories().then((data) => setCategories(data.categories)).catch(() => setCategories([])); }, []);
  return <><Header categories={categories} /><Routes><Route path="/" element={<HomePage categories={categories} />} /><Route path="/category/:slug" element={<CollectionPage mode="category" />} /><Route path="/search" element={<CollectionPage mode="search" />} /><Route path="/product/:id" element={<ProductPage />} /><Route path="/sales-inbox" element={<SalesInboxPage />} /><Route path="*" element={<PageState error message="This page wandered off." />} /></Routes><Footer /></>;
}
