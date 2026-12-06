import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Polyline, Tooltip, useMap } from 'react-leaflet'
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet'
import { setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import 'leaflet/dist/leaflet.css'
setWorkerUrl(workerUrl)
const center = [40.7548, -73.989]
function Basemap() {
  const map = useMap()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let layer
    try {
      layer = maplibreGL({ style: 'https://tiles.openfreemap.org/styles/positron', interactive: false, attributionControl: false }).addTo(map)
      layer.getMaplibreMap().on('error', () => { if (map.hasLayer(layer)) map.removeLayer(layer); setFailed(true) })
    } catch { setFailed(true) }
    return () => { if (layer && map.hasLayer(layer)) map.removeLayer(layer) }
  }, [map])
  return failed ? <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap contributors' /> : null
}
function Focus({ item, reset }) {
  const map = useMap()
  useEffect(() => { if (item) map.fitBounds(item.coordinates, { padding: [65,65], maxZoom: 17 }); else map.setView(center, 14) }, [map,item,reset])
  return null
}
const format = n => n.toLocaleString()
export default function App() {
  const [data,setData] = useState(null)
  const [error,setError] = useState(false)
  const [attempt,setAttempt] = useState(0)
  const [mode,setMode] = useState('streets')
  const [query,setQuery] = useState('')
  const [sort,setSort] = useState('tickets')
  const [selected,setSelected] = useState(null)
  const [reset,setReset] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}data/explorer.json`, { signal: controller.signal }).then(r => { if(!r.ok) throw Error('Data unavailable'); return r.json() }).then(setData).catch(e => { if(e.name !== 'AbortError') setError(true) })
    return () => controller.abort()
  }, [attempt])
  const items = data?.[mode] || []
  const results = items.filter(x => `${x.name} ${x.between || ''}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => sort === 'tickets' ? b.count-a.count : a.name.localeCompare(b.name))
  const max = Math.max(1,...items.map(x=>x.count))
  function switchMode(value) { setMode(value); setSelected(null); setQuery('') }
  const point = selected?.coordinates[Math.floor(selected.coordinates.length/2)]
  return <div className="app">
    <header><a className="brand" href="./"><span className="brand-icon">S</span> Streetwise<span className="brand-sub">NEW YORK</span></a><span className="preview">Research preview</span></header>
    <main><aside>
      <div className="sidebar-top"><div className="eyebrow">A CLOSER LOOK AT THE CITY</div><h1>Every street tells a story.</h1><p className="intro">Explore parking ticket patterns, one street at a time.</p>
      <div className="notice"><span className="dot"/> Illustrative demo <p>Counts and locations are sample data, not NYC findings. The original processed dataset has not been recovered.</p></div>
      <div className="tabs" aria-label="Map layer">{['streets','blocks'].map(m=><button key={m} aria-pressed={mode===m} className={mode===m?'active':''} onClick={()=>switchMode(m)}>{m==='streets'?'Street overview':'Block explorer'}</button>)}</div>
      <label className="search"><span>⌕</span><input aria-label="Search streets" placeholder="Find a street or avenue" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}>×</button>}</label></div>
      <div className="sidebar-scroll">
      {error ? <div className="empty"><h2>Data couldn’t load</h2><button onClick={()=>{setError(false);setAttempt(x=>x+1)}}>Try again</button></div> : !data ? <p className="empty" role="status">Loading the explorer…</p> : selected ? <section className="detail">
        <button className="back" onClick={()=>setSelected(null)}>← All {mode}</button><div className="eyebrow">{mode==='blocks'?'ILLUSTRATIVE BLOCK':'ILLUSTRATIVE STREET'}</div><h2>{selected.name}</h2><p className="muted">{selected.between || 'Midtown Manhattan · Sample corridor'}</p>
        <div className="stat"><strong>{format(selected.count)}</strong><span>sample tickets</span><small>Illustrative period · July 2026</small></div>
        <div className="insight"><span className="eyebrow">WHAT THIS VIEW CAN SHOW</span><h3>{selected.reason}</h3><p>This sample demonstrates how a leading violation could be presented. It is not a measured finding for this location.</p></div>
        <details open><summary>Violations & time patterns</summary>{selected.violations.map(v=><div className="bar-item" key={v.name}><div><span>{v.name}</span><b>{v.share}%</b></div><div className="track"><div style={{width:`${v.share}%`}}/></div></div>)}<p className="small muted">Illustrative shares. Historical ticket counts do not measure your probability of receiving a ticket.</p></details>
        <div className="links"><a href={`https://www.google.com/maps/search/?api=1&query=${point.join(',')}`} target="_blank" rel="noreferrer">Open in Google Maps ↗</a><a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${point.join(',')}`} target="_blank" rel="noreferrer">Look around ↗</a></div>
        <details><summary>About this location & data</summary><p className="small muted">Lines are approximate demonstration geometry. Maps links use a representative point, not a ticket address. Real block analysis requires address-range matching and review against NYC street geography. Always check posted parking signs.</p></details>
      </section> : <><div className="list-heading"><span>{results.length} {mode==='blocks'?'sample blocks':'sample streets'}</span><select aria-label="Sort results" value={sort} onChange={e=>setSort(e.target.value)}><option value="tickets">Most tickets</option><option value="name">Street name</option></select></div>{results.length===0?<div className="empty"><h2>No streets found</h2><p>Try “40” or “Broadway”.</p></div>:results.map((item,i)=><button className="result" key={item.id} onClick={()=>setSelected(item)}><span className="rank">{String(i+1).padStart(2,'0')}</span><span className="result-name"><strong>{item.name}</strong><small>{item.between || 'Midtown Manhattan'}</small></span><span className="count">{format(item.count)}<small>sample tickets</small></span></button>)}<div className="footnote">A starting point for understanding patterns.<br/>Not parking advice or a prediction.</div></>}
      </div>
    </aside><section className="map-area" aria-label="Parking explorer map"><MapContainer center={center} zoom={14} zoomControl={true}><Basemap/><Focus item={selected} reset={reset}/>{results.map(item=><Polyline key={item.id} positions={item.coordinates} pathOptions={{ color:selected?.id===item.id?'#0066ff':`hsl(${38-28*Math.sqrt(item.count/max)},88%,${62-20*Math.sqrt(item.count/max)}%)`,weight:selected?.id===item.id?7:4,opacity:.95 }} eventHandlers={{click:()=>setSelected(item)}}><Tooltip>{item.name} · {format(item.count)} sample tickets</Tooltip></Polyline>)}</MapContainer>
      <div className="map-title"><span className="dot"/><span>Manhattan <small>Illustrative data · {mode==='blocks'?'Block explorer':'Street overview'}</small></span></div><button className="reset" onClick={()=>{setSelected(null);setReset(x=>x+1)}}>⌖ Reset view</button>
      <div className="legend"><div>Sample ticket volume</div><div className="gradient"/><span>Fewer <span>More</span></span><small>Blue = selected location</small></div><div className="attribution"><a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://openmaptiles.org">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a></div>
    </section></main>
  </div>
}
