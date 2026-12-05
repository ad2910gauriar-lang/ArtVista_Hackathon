import {useState,useEffect} from 'react';
import {Routes,Route} from 'react-router-dom';
import {Navbar} from './components.jsx';
import {Home,Gallery,ArtDetails,Login,SignupChoice,Signup,Dashboard,Cart,NotFound} from './pages.jsx';
import {SEED_ART,SEED_USERS} from './data.js';

/* CONCEPT 2: custom hook built on useState + useEffect (state that survives refresh) */
function usePersist(key,initial){
  const [value,setValue]=useState(()=>{try{return JSON.parse(localStorage.getItem(key))??initial}catch{return initial}});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}},[key,value]);
  return [value,setValue];
}

export default function App(){
  // CONCEPT 2: shared state lives here and goes down to children as PROPS (concept 3)
  const [users,setUsers]=usePersist('av_users',SEED_USERS);
  const [user,setUser]=usePersist('av_user',null);
  const [artworks,setArtworks]=usePersist('av_art',SEED_ART);
  const [cart,setCart]=useState([]);
  const [dark,setDark]=useState(false);
  useEffect(()=>{document.body.classList.toggle('dark',dark)},[dark]);

  const login=(email,password)=>{const u=users.find(x=>x.email===email&&x.password===password);if(u)setUser(u);return !!u};
  const register=u=>{if(users.some(x=>x.email===u.email))return 'exists';setUsers([...users,u]);setUser(u)};
  const logout=()=>{setUser(null);setCart([])};
  const addToCart=id=>setCart(c=>c.includes(id)?c:[...c,id]);
  const checkout=()=>{setArtworks(list=>list.map(a=>cart.includes(a.id)?{...a,soldTo:user.name}:a));setCart([])};
  const bid=(id,amt)=>setArtworks(list=>list.map(a=>{
    const top=a.bids.length?Math.max(...a.bids.map(b=>b.amt)):a.price-1;
    return a.id===id&&amt>top?{...a,bids:[...a.bids,{who:user.name,amt}]}:a}));
  const upload=art=>setArtworks(list=>[art,...list]);
  const accept=id=>setArtworks(list=>list.map(a=>a.id===id?{...a,soldTo:a.bids[a.bids.length-1].who}:a));
  const remove=id=>setArtworks(list=>list.filter(a=>a.id!==id));

  return (<>
    <Navbar user={user} cartCount={cart.length} dark={dark} onToggleDark={()=>setDark(d=>!d)} onLogout={logout}/>
    {/* CONCEPT 4: route table. :id and :role are URL parameters, "*" catches unknown URLs */}
    <Routes>
      <Route path="/" element={<Home user={user} artworks={artworks} onAddToCart={addToCart}/>}/>
      <Route path="/gallery" element={<Gallery artworks={artworks} onAddToCart={addToCart}/>}/>
      <Route path="/art/:id" element={<ArtDetails artworks={artworks} user={user} onAddToCart={addToCart} onBid={bid}/>}/>
      <Route path="/login" element={<Login onLogin={login}/>}/>
      <Route path="/signup" element={<SignupChoice/>}/>
      <Route path="/signup/:role" element={<Signup onRegister={register}/>}/>
      <Route path="/dashboard" element={<Dashboard user={user} artworks={artworks} onUpload={upload} onAccept={accept} onRemove={remove}/>}/>
      <Route path="/cart" element={<Cart user={user} artworks={artworks} cart={cart} onRemove={id=>setCart(c=>c.filter(x=>x!==id))} onCheckout={checkout}/>}/>
      <Route path="*" element={<NotFound/>}/>
    </Routes>
    <footer>ArtVista · original art, collected and sold.</footer>
  </>);
}
