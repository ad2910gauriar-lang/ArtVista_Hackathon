import {useState} from 'react';
import {NavLink,Link} from 'react-router-dom';
import {inr,topBid} from './data.js';

/* ===== CONCEPT 3 (Props): reusable Button, configured only through props ===== */
export function Button({label,onClick,variant='primary',type='button',disabled}){
  return <button type={type} className={'btn '+variant} onClick={onClick} disabled={disabled}>{label}</button>;
}

/* Artwork picture: uploaded image, or a generated colour painting from props */
export function ArtThumb({art}){
  if(art.image) return <img className="thumb" src={art.image} alt={art.title}/>;
  const [a,b,c]=art.colors||['#7c3aed','#06b6d4','#f472b6'];
  return <div className="thumb" role="img" aria-label={art.title}
    style={{background:`radial-gradient(circle at 25% 30%,${a},transparent 55%),radial-gradient(circle at 75% 70%,${c},transparent 50%),linear-gradient(135deg,${b},${a})`}}/>;
}

/* ===== CONCEPT 1 (Component rendering): conditional status, like Pass/Fail ===== */
export function StatusBadge({art}){
  if(art.soldTo) return <span className="tag sold">Sold</span>;
  if(art.mode==='bid') return <span className="tag live">Auction</span>;
  return <span className="tag">Buy now</span>;
}

/* Product card: receives the artwork object and a callback as props */
export function ArtCard({art,onAddToCart}){
  return (
    <div className="card">
      <Link to={`/art/${art.id}`}><ArtThumb art={art}/></Link>
      <h3>{art.title}</h3>
      <p className="mut">{art.artist} · {art.category}</p>
      <div className="row between">
        <b className="price">{art.mode==='bid'?'Bid ':''}{inr(topBid(art))}</b>
        <StatusBadge art={art}/>
      </div>
      <div className="row">
        <Link className="btn ghost" to={`/art/${art.id}`}>View</Link>
        {art.mode==='fixed'&&!art.soldTo&&<Button label="Add to cart" onClick={()=>onAddToCart(art.id)}/>}
      </div>
    </div>
  );
}

/* ===== CONCEPT 4 (Routing): Navbar built with NavLink (active class is automatic) ===== */
export function Navbar({user,cartCount,dark,onToggleDark,onLogout}){
  const cls=({isActive})=>isActive?'active':'';
  return (
    <nav className="navbar">
      <Link to="/" className="logo">ArtVista</Link>
      <div className="links">
        <NavLink to="/" end className={cls}>Home</NavLink>
        <NavLink to="/gallery" className={cls}>Gallery</NavLink>
        <NavLink to="/dashboard" className={cls}>{user?(user.role==='admin'?'Admin studio':'My collection'):'Dashboard'}</NavLink>
        <NavLink to="/cart" className={cls}>Cart ({cartCount})</NavLink>
      </div>
      <div className="row">
        <Button label={dark?'Light':'Dark'} variant="ghost" onClick={onToggleDark}/>
        {/* CONCEPT 1: login status display */}
        {user
          ? <><span className="chip">{user.name} · {user.role}</span><Button label="Logout" variant="ghost" onClick={onLogout}/></>
          : <><NavLink to="/login" className="btn ghost">Login</NavLink><NavLink to="/signup" className="btn primary">Sign up</NavLink></>}
      </div>
    </nav>
  );
}

/* ===== CONCEPT 2 (State): bid box with counter-style +/- buttons (useState) ===== */
export function BidBox({art,onBid}){
  const min=topBid(art)+(art.bids.length?100:0);
  const [amount,setAmount]=useState(min);
  return (
    <div className="bidbox">
      <p className="mut">Current bid</p>
      <div className="big">{inr(topBid(art))}</div>
      <div className="row">
        <Button label="−" variant="ghost" onClick={()=>setAmount(v=>Math.max(min,v-500))}/>
        <input type="number" value={amount} onChange={e=>setAmount(+e.target.value)} aria-label="Your bid"/>
        <Button label="+" variant="ghost" onClick={()=>setAmount(v=>v+500)}/>
      </div>
      <Button label={`Place bid of ${inr(amount)}`} onClick={()=>onBid(art.id,amount)}/>
      <ul className="hist">{art.bids.slice().reverse().map((b,i)=><li key={i}><span>{b.who}</span><b>{inr(b.amt)}</b></li>)}</ul>
    </div>
  );
}
