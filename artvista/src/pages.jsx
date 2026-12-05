import {useState} from 'react';
import {Link,useParams,useNavigate,Navigate} from 'react-router-dom';
import {Button,ArtCard,ArtThumb,StatusBadge,BidBox} from './components.jsx';
import {CATEGORIES,inr,topBid} from './data.js';

/* ---------- Home: conditional rendering by login status ---------- */
export function Home({user,artworks,onAddToCart}){
  return (<>
    <section className="hero"><div>
      <h1>Discover art that speaks to you</h1>
      {user?<p>Welcome back, <b>{user.name}</b>. Your {user.role==='admin'?'studio':'collection'} is waiting.</p>
           :<p>Browse, buy and bid on original art, or open an admin account and sell yours.</p>}
      <div className="row"><Link className="btn primary" to="/gallery">Explore art</Link>
        {!user&&<Link className="btn ghost" to="/signup">Sign up</Link>}</div>
    </div></section>
    {/* CONCEPT 1: sign-up cards only render when nobody is logged in */}
    {!user&&<section className="sec"><h2>Join ArtVista</h2><div className="two">
      <Link className="role" to="/signup/user"><h3>🖼 Sign up as User</h3><p className="mut">Browse, buy artworks and bid in auctions.</p></Link>
      <Link className="role" to="/signup/admin"><h3>🎨 Sign up as Admin (Artist)</h3><p className="mut">Upload art, name it and set fixed, random or bid pricing.</p></Link></div></section>}
    <section className="sec"><h2>Featured works</h2>
      <div className="grid">{artworks.slice(0,3).map(a=><ArtCard key={a.id} art={a} onAddToCart={onAddToCart}/>)}</div></section>
  </>);
}

/* ---------- Gallery: three useState hooks drive live filtering ---------- */
export function Gallery({artworks,onAddToCart}){
  const [q,setQ]=useState('');
  const [cat,setCat]=useState('All');
  const [type,setType]=useState('all');
  const list=artworks.filter(a=>(a.title+a.artist).toLowerCase().includes(q.toLowerCase())&&(cat==='All'||a.category===cat)&&(type==='all'||a.mode===type));
  return (<section className="sec"><h2>Explore the exhibition</h2>
    <div className="row wrap">
      <input placeholder="Search title or artist…" value={q} onChange={e=>setQ(e.target.value)} aria-label="Search"/>
      <select value={cat} onChange={e=>setCat(e.target.value)} aria-label="Category"><option>All</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
      <select value={type} onChange={e=>setType(e.target.value)} aria-label="Sale type"><option value="all">Buy now and auctions</option><option value="fixed">Buy now</option><option value="bid">Auctions</option></select>
    </div>
    {list.length===0?<p className="mut">No artwork matches your search.</p>
      :<div className="grid">{list.map(a=><ArtCard key={a.id} art={a} onAddToCart={onAddToCart}/>)}</div>}
  </section>);
}

/* ---------- Details page: CONCEPT 4 useParams reads :id from /art/:id ---------- */
export function ArtDetails({artworks,user,onAddToCart,onBid}){
  const {id}=useParams();
  const navigate=useNavigate();
  const art=artworks.find(a=>a.id===Number(id));
  if(!art) return <NotFound message="That artwork doesn’t exist."/>;
  const needLogin=()=>navigate('/login');
  return (<section className="sec two">
    <ArtThumb art={art}/>
    <div><h2>{art.title}</h2><p className="mut">by {art.artist} · {art.category}</p><StatusBadge art={art}/>
      {art.soldTo?<p className="big">Sold to {art.soldTo} for {inr(topBid(art))}</p>
       :art.mode==='bid'?<BidBox key={topBid(art)} art={art} onBid={(i,amt)=>user?onBid(i,amt):needLogin()}/>
       :<><div className="big">{inr(art.price)}{art.rnd&&<small> surprise price</small>}</div>
         <Button label="Add to cart" onClick={()=>user?onAddToCart(art.id):needLogin()}/></>}
      <p><Button label="← Back" variant="ghost" onClick={()=>navigate(-1)}/></p></div>
  </section>);
}

/* ---------- Login: controlled form (useState), then navigate to /dashboard ---------- */
export function Login({onLogin}){
  const [form,setForm]=useState({email:'',password:''});
  const [error,setError]=useState('');
  const navigate=useNavigate();
  const set=k=>e=>setForm({...form,[k]:e.target.value});
  const submit=e=>{e.preventDefault();
    const ok=onLogin(form.email.trim().toLowerCase(),form.password);
    if(ok) navigate('/dashboard'); else setError('Email or password is incorrect.');};
  return (<section className="sec narrow"><h2>Login</h2>
    <form onSubmit={submit}>
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required/>
      <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required/>
      {error&&<p className="err">{error}</p>}
      <Button type="submit" label="Login"/>
    </form>
    <p className="mut">Demo: user@art.com or admin@art.com, password 1234. New here? <Link to="/signup">Sign up</Link></p>
  </section>);
}

/* ---------- SIGN UP: choose User or Admin, then fill the form (route /signup/:role) ---------- */
export function SignupChoice(){
  return (<section className="sec narrow"><h2>Create your account</h2>
    <Link className="role" to="/signup/user"><h3>🖼 User</h3><p className="mut">Buy artworks and bid in live auctions.</p></Link>
    <Link className="role" to="/signup/admin"><h3>🎨 Admin (Artist)</h3><p className="mut">Upload your art and manage sales from the studio.</p></Link>
    <p className="mut">Already registered? <Link to="/login">Login</Link></p></section>);
}

export function Signup({onRegister}){
  const {role}=useParams();                       // 'user' or 'admin' from the URL
  const [form,setForm]=useState({name:'',email:'',password:'',confirm:''});
  const [error,setError]=useState('');
  const navigate=useNavigate();
  if(role!=='user'&&role!=='admin') return <NotFound message="Unknown account type."/>;
  const admin=role==='admin';
  const set=k=>e=>setForm({...form,[k]:e.target.value});
  const submit=e=>{e.preventDefault();
    if(form.password.length<4) return setError('Password needs at least 4 characters.');
    if(form.password!==form.confirm) return setError('Passwords do not match.');
    const res=onRegister({name:form.name.trim(),email:form.email.trim().toLowerCase(),password:form.password,role});
    if(res==='exists') setError('That email is already registered.'); else navigate('/dashboard');};
  return (<section className="sec narrow"><h2>{admin?'Sign up as Admin (Artist)':'Sign up as User'}</h2>
    <div className="row"><Button label="User" variant={admin?'ghost':'primary'} onClick={()=>navigate('/signup/user')}/>
      <Button label="Admin (Artist)" variant={admin?'primary':'ghost'} onClick={()=>navigate('/signup/admin')}/></div>
    <form onSubmit={submit}>
      <input placeholder={admin?'Artist / studio name':'Full name'} value={form.name} onChange={set('name')} required/>
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required/>
      <input type="password" placeholder="Password" value={form.password} onChange={set('password')} required/>
      <input type="password" placeholder="Confirm password" value={form.confirm} onChange={set('confirm')} required/>
      {error&&<p className="err">{error}</p>}
      <Button type="submit" label={admin?'Create admin account':'Create user account'}/>
    </form>
    <p className="mut">Already registered? <Link to="/login">Login</Link></p></section>);
}

/* ---------- Dashboard: protected route, different interface per role ---------- */
export function Dashboard({user,artworks,...fn}){
  if(!user) return <Navigate to="/login" replace/>;
  return user.role==='admin'?<AdminStudio user={user} artworks={artworks} {...fn}/>:<UserDashboard user={user} artworks={artworks}/>;
}

function UserDashboard({user,artworks}){
  const owned=artworks.filter(a=>a.soldTo===user.name);
  const bidding=artworks.filter(a=>!a.soldTo&&a.bids.some(b=>b.who===user.name));
  const Row=({a,note})=><div className="wk"><div className="mini"><ArtThumb art={a}/></div><div><b><Link to={`/art/${a.id}`}>{a.title}</Link></b><p className="mut">{note}</p></div></div>;
  return (<section className="sec"><h2>My collection</h2>
    <div className="stats"><div><b>{owned.length}</b>Owned</div><div><b>{bidding.length}</b>Active bids</div><div><b>{inr(owned.reduce((s,a)=>s+topBid(a),0))}</b>Spent</div></div>
    <h3>Owned</h3>{owned.length?owned.map(a=><Row key={a.id} a={a} note={inr(topBid(a))}/>):<p className="mut">Nothing yet. <Link to="/gallery">Browse the gallery</Link>.</p>}
    <h3>Active bids</h3>{bidding.length?bidding.map(a=><Row key={a.id} a={a} note={(a.bids[a.bids.length-1].who===user.name?'You are winning at ':'Outbid, now ')+inr(topBid(a))}/>):<p className="mut">No bids placed.</p>}
  </section>);
}

/* ---------- Admin (artist) interface: upload, name, price (fixed / randomize / ask for bids) ---------- */
function AdminStudio({user,artworks,onUpload,onAccept,onRemove}){
  const empty={title:'',category:CATEGORIES[0],mode:'fixed',price:5000,min:3000,max:20000,rolled:null};
  const [f,setF]=useState(empty);
  const [image,setImage]=useState(null);
  const [msg,setMsg]=useState('');
  const mine=artworks.filter(a=>a.owner===user.email);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const rand=()=>Math.round((+f.min+Math.random()*(f.max-f.min))/100)*100;
  const pick=e=>{const file=e.target.files[0];if(!file)return;
    if(file.size>1.5*1024*1024) return setMsg('Choose an image under 1.5 MB.');
    const r=new FileReader();r.onload=()=>{setImage(r.result);setMsg('')};r.readAsDataURL(file)};
  const publish=e=>{e.preventDefault();
    if(!image) return setMsg('Upload your artwork first.');
    let price=+f.price,rnd=false,mode=f.mode;
    if(mode==='random'){if(!(+f.max>+f.min)) return setMsg('Highest price must be above lowest.');price=f.rolled||rand();rnd=true;mode='fixed'}
    if(!(price>=100)) return setMsg('Price must be at least ₹100.');
    onUpload({id:Date.now(),title:f.title.trim()||'Untitled',artist:user.name,owner:user.email,category:f.category,mode,price,rnd,bids:[],image});
    setF(empty);setImage(null);setMsg('Published to the gallery.')};
  const sold=mine.filter(a=>a.soldTo);
  return (<section className="sec"><h2>Admin studio</h2>
    <div className="stats"><div><b>{mine.length}</b>Listed</div><div><b>{sold.length}</b>Sold</div><div><b>{inr(sold.reduce((s,a)=>s+topBid(a),0))}</b>Earned</div></div>
    <div className="two">
      <form onSubmit={publish}><h3>Upload artwork</h3>
        <input type="file" accept="image/*" onChange={pick} aria-label="Artwork file"/>
        {image&&<img className="thumb" src={image} alt="Preview"/>}
        <input placeholder="Name your artwork (optional)" value={f.title} onChange={set('title')}/>
        <select value={f.category} onChange={set('category')} aria-label="Category">{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
        <select value={f.mode} onChange={set('mode')} aria-label="Pricing"><option value="fixed">Fixed price</option><option value="random">Randomize price</option><option value="bid">Ask for bids</option></select>
        {f.mode!=='random'&&<input type="number" min="100" value={f.price} onChange={set('price')} aria-label={f.mode==='bid'?'Starting bid':'Price'}/>}
        {f.mode==='random'&&<><div className="row"><input type="number" value={f.min} onChange={set('min')} aria-label="Lowest"/><input type="number" value={f.max} onChange={set('max')} aria-label="Highest"/></div>
          <div className="big">{f.rolled?inr(f.rolled):'₹ ?'}</div><Button label="Roll the price" variant="ghost" onClick={()=>setF({...f,rolled:rand()})}/></>}
        {msg&&<p className="err">{msg}</p>}
        <Button type="submit" label="Publish to gallery"/>
      </form>
      <div><h3>My works</h3>
        {mine.length===0&&<p className="mut">Nothing listed yet.</p>}
        {mine.map(a=><div className="wk" key={a.id}><div className="mini"><ArtThumb art={a}/></div>
          <div><b>{a.title}</b><p className="mut">{a.soldTo?`Sold to ${a.soldTo} for ${inr(topBid(a))}`:a.mode==='bid'?`Auction · top ${inr(topBid(a))} · ${a.bids.length} bids`:`Listed at ${inr(a.price)}`}</p>
            {!a.soldTo&&a.mode==='bid'&&a.bids.length>0&&<Button label="Accept top bid" variant="ghost" onClick={()=>onAccept(a.id)}/>}
            {!a.soldTo&&<Button label="Remove" variant="ghost" onClick={()=>onRemove(a.id)}/>}</div></div>)}
      </div>
    </div></section>);
}

/* ---------- Cart ---------- */
export function Cart({user,artworks,cart,onRemove,onCheckout}){
  const navigate=useNavigate();
  const items=cart.map(id=>artworks.find(a=>a.id===id)).filter(a=>a&&!a.soldTo);
  const total=items.reduce((s,a)=>s+a.price,0);
  const pay=()=>{if(!user)return navigate('/login');onCheckout();navigate('/dashboard')};
  return (<section className="sec narrow"><h2>Your cart</h2>
    {items.length===0?<p className="mut">Your cart is empty. <Link to="/gallery">Find something to collect</Link>.</p>:<>
      {items.map(a=><div className="wk" key={a.id}><div className="mini"><ArtThumb art={a}/></div><div><b>{a.title}</b><p className="mut">{inr(a.price)}</p></div><Button label="Remove" variant="ghost" onClick={()=>onRemove(a.id)}/></div>)}
      <div className="row between"><b>Total</b><b className="price">{inr(total)}</b></div>
      <Button label={user?'Pay and collect':'Login to pay'} onClick={pay}/></>}
  </section>);
}

/* ---------- CONCEPT 4: 404 page, rendered by the path="*" route ---------- */
export function NotFound({message='We couldn’t find that page.'}){
  return <section className="sec narrow center"><h1 className="big404">404</h1><p>{message}</p><Link className="btn primary" to="/">Back to home</Link></section>;
}
