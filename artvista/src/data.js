export const CATEGORIES=['Painting','Digital Art','Photography','Abstract','Sculpture','Traditional Art'];
// mode 'fixed' = buy now, mode 'bid' = auction (price is the starting bid)
export const SEED_ART=[
 {id:1,title:'Monsoon Reverie',artist:'Priya Mehta',category:'Digital Art',mode:'fixed',price:14500,bids:[],colors:['#7c3aed','#06b6d4','#f472b6']},
 {id:2,title:'Ocean Serenity',artist:'Rahul Sharma',category:'Painting',mode:'bid',price:18000,bids:[{who:'Meera K.',amt:19000}],colors:['#0ea5e9','#1e3a8a','#99f6e4']},
 {id:3,title:'Amber Circuit',artist:'Kabir Nair',category:'Abstract',mode:'fixed',price:9800,bids:[],colors:['#f59e0b','#b45309','#fde68a']},
 {id:4,title:'Midnight Hills',artist:'Ananya Rao',category:'Painting',mode:'bid',price:22000,bids:[],colors:['#312e81','#7c3aed','#fb7185']},
 {id:5,title:'Lotus Static',artist:'Priya Mehta',category:'Digital Art',mode:'fixed',price:7600,bids:[],colors:['#ec4899','#14b8a6','#fef08a']},
 {id:6,title:'Echo Garden',artist:'Kabir Nair',category:'Traditional Art',mode:'fixed',price:11200,bids:[],colors:['#16a34a','#064e3b','#bef264']}
];
// roles: 'user' (buy and bid) or 'admin' (artist: upload and sell)
export const SEED_USERS=[
 {name:'Demo User',email:'user@art.com',password:'1234',role:'user'},
 {name:'Demo Admin',email:'admin@art.com',password:'1234',role:'admin'}
];
export const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
export const topBid=a=>a.bids.length?Math.max(...a.bids.map(b=>b.amt)):a.price;
