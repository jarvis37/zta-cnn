import { useState } from 'react'
import { Link } from 'react-router'
import run from './board.json'
import './board.css'

export function BoardSummary(){
 return <div className="benchTop">
 <div className="benchTag">ZEDBOARD &nbsp; / &nbsp; XC7Z020 &nbsp; · &nbsp; 13 DEC 2026</div>
 <div className="benchStats">{[['88.31%','CIFAR-10 top 1'],['27.85 ms','ZTA inference'],['1.42×','vs. Cortex-A9'],[run.fps+' FPS','Live camera']].map(([v,k])=><div key={k}><strong>{v}</strong>{k}</div>)}</div>
 <p>All 100,000 output bytes matched the integer reference across 10,000 test images. The camera benchmark measures a separate, unlabeled stream.</p>
 <Link to="/hardware">Explore the board measurements →</Link> <Link className="block" to="/demo">Classify an image or start the webcam →</Link>
 </div>
}
export default function Bench(){
 const [view,set]=useState(0)
 const rows=run.series[view]!
 const max=Math.max(...rows.map(r=>r.ms))
 return <article className="bench">
 <div className="benchTop">
 <div className="benchTag">01 &nbsp; / &nbsp; ON-BOARD TIMING &nbsp; · &nbsp; MILLISECONDS</div>
 <h2>From 39.43 to 27.85 ms per image</h2>
 <div className="benchTabs">{['Inference','Layer profile','Active cores'].map((x,i)=><button type="button" key={x} aria-pressed={view===i} onClick={()=>set(i)}>{x}</button>)}</div>
 <div aria-live="polite">{rows.map(r=><div key={r.name} className="benchRow"><span>{r.name}</span><div><i style={{width:(r.ms/max*100)+'%'}}/></div><b>{r.ms.toFixed(3)}</b></div>)}</div>
 <p>{['Same uint8 model and 10,000 images in DDR. The A9 used NEON and caches. ZTA used four cores. CPU cycle counts and ARM-observed layer markers exclude image transfer and display.','Convolutions 2, 4 and 6 account for 69% of tuned latency. Pooling 16 adjacent channels together and skipping redundant cache invalidations cut overall latency by 0.40%.','First 1,000 images on the same four-core bitstream. Scheduling work on all four cores yielded 3.05× single-core throughput. The area table below uses independent synthesis runs.'][view]}</p>
 </div>
 <h2>What the webcam delivers</h2>
 <p>The laptop crops the center square and sends planar 32 × 32 RGB frames over J17. Two DDR buffers let the FPGA classify one image while the next transfers. The laptop pairs each returned score vector with its input.</p>
 <div className="benchTiles">{[[run.fps,'Live classifications/s'],[run.gui,'Preview updates/s'],['27.63','Replay images/s'],['35.91','Compute-only images/s']].map(([val,label])=><div key={label}><strong>{val}</strong>{label}</div>)}</div>
 <p>{run.caption} Sequential USB replay reached 17.69 images/s. Pipelining reached 27.63 on the same 200 images per pass, with zero mismatched scores. The live camera requires the local USB bridge.</p>
 <h2>What fits on the XC7Z020</h2>
 <div style={{overflowX:'auto'}}><table className="list"><thead><tr>{['Physical cores','LUTs','Registers','BRAM tiles','DSPs'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{run.area.map(r=><tr key={r[0]}>{r.map((x,i)=><td key={i}>{x.toLocaleString('en-US')}</td>)}</tr>)}</tbody></table></div>
 <p>Vivado 2025.2 synthesis estimates above. Only the four-core build was routed and tested. After routing it used 74.03% of LUTs, 47.13% of registers, 82.14% of block RAM and 25.45% of DSPs. Setup slack rounded to 0.000 ns and hold slack was 0.034 ns.</p>
 <h2>Speed and energy tell different stories</h2>
 <p>Vivado estimated 1.681 W for the PS-only CPU scenario and 3.245 W for the active accelerator design. Multiplying by stage time gives 66.28 mJ and 90.37 mJ per image, assuming unchanged ZTA power after tuning. These estimates exclude external DDR and supply losses. Board-level measurements require a power logger.</p>
 <p>Five post-run chip readings ranged from 55.5 to 56.0 °C. The maximum register read 58.2 °C over an unknown interval.</p>
 <h2>Inspect the evidence</h2>
 <div className="benchLinks">{['Report.html','summary.csv','stage_means_ms.csv','synthesis.csv','camera.json'].map(f=><a key={f} href={import.meta.env.BASE_URL+'bench/'+f}>{f} ↗</a>)}</div>
 </article>
}
