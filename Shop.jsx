import React from 'react'

export const SHOP_ITEMS = [
  { id:'poster', name:'Poster', cost:20, desc:'Bright wall poster' },
  { id:'speakers', name:'Speakers', cost:35, desc:'Stereo speakers' },
  { id:'video_games', name:'Video Games', cost:50, desc:'Console + games' },
  { id:'ball', name:'Ball', cost:10, desc:'Fetch toy' }
]

export default function Shop({ snacks, owned, onBuy, onClose }){
  return (
    <div className=\"shop-panel\"> 
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}> 
        <strong>Shop</strong>
        <div>
          <button className=\"btn\" onClick={onClose}>Close</button>
        </div>
      </div>
      <div style={{marginTop:8}}>Snacks: <strong>{snacks}</strong> 🍖</div>
      <div style={{marginTop:10, display:'grid', gridTemplateColumns:'1fr 1fr', gap:10}}>
        {SHOP_ITEMS.map(it=>{
          const ownedAlready = owned.includes(it.id)
          return (
            <div key={it.id} style={{border:'1px solid #eef2ff',padding:8,borderRadius:10,background:'#fff'}}> 
              <div style={{fontWeight:700}}>{it.name}</div>
              <div style={{fontSize:12,color:'#6b7280'}}>{it.desc}</div>
              <div style={{marginTop:8,display:'flex',justifyContent:'space-between',alignItems:'center'}}> 
                <div><strong>{it.cost}</strong> 🍖</div>
                <button className=\"btn\" disabled={ownedAlready || snacks < it.cost} onClick={()=>onBuy(it)}>{ownedAlready? 'Owned':'Buy'}</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
