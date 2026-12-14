import samples from './samples.json'
import { useEffect, useRef, useState } from 'react'
const labels=['Airplane','Automobile','Bird','Cat','Deer','Dog','Frog','Horse','Ship','Truck']
export default function Camera(){
 const [pin,code]=useState('')
 const [sample,setSample]=useState<number|null>(null)
 const [inputImage,setInputImage]=useState<string>('')
 const [msg,status]=useState('Offline · start Website.cmd on the board computer.')
 const [busy,active]=useState(false)
 const [scores,rank]=useState<number[]>([])
 const [rate,metrics]=useState('')
 const video=useRef<HTMLVideoElement>(null)
 const screen=useRef<HTMLCanvasElement>(null)
 const stop=useRef<()=>void>(()=>{})
 useEffect(()=>{
  const end=()=>stop.current()
  const hidden=()=>{if(document.hidden)end()}
  window.addEventListener('pagehide',end)
  document.addEventListener('visibilitychange',hidden)
  return ()=>{end();window.removeEventListener('pagehide',end);document.removeEventListener('visibilitychange',hidden)}
 },[])
 function start(){
  if(busy)return
  const v=video.current!,preview=screen.current!
  let ws:WebSocket|undefined,stream:MediaStream|undefined,closed=false,timer=0,frame=0
  // One image executing on the FPGA, one request in transport.
  // A "primed" reply starts execution without retiring a prediction.
  const pending:ImageData[]=[]
  let primed=false,latest:ImageData|undefined
 const still=new Image()
  const bytes=new Uint8Array(3072)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=32
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  const output=preview.getContext('2d')!
  let since=0,n=0,total=0
  function end(message='Stopped · camera released'){
   if(closed)return
   closed=true
   clearTimeout(timer)
   if(frame)v.cancelVideoFrameCallback(frame)
   stream?.getTracks().forEach(t=>t.stop())
   v.srcObject=null
   ws?.close()
   if(!inputImage||!total)output.clearRect(0,0,32,32)
   active(false);status(message);if(!inputImage||!total){rank([]);metrics('')}
  }
  stop.current=()=>end()
  rank([]);metrics('');output.clearRect(0,0,32,32);active(true);status('Connecting to the local bridge…')
  function sendLatest(){
   if(!latest||closed||ws?.readyState!==WebSocket.OPEN||pending.length>=2)return
   const image=latest
   latest=undefined
   const rgba=image.data
   for(let i=0;i<1024;i++){
    bytes[i]=rgba[4*i];bytes[i+1024]=rgba[4*i+1];bytes[i+2048]=rgba[4*i+2]
   }
   pending.push(image)
   ws.send(bytes)
  }
  function capture(){
   if(closed)return
   if(inputImage){
    const d=Math.min(still.width,still.height)
    ctx.drawImage(still,(still.width-d)/2,(still.height-d)/2,d,d,0,0,32,32)
    for(let i=0;i<2;i++){latest=ctx.getImageData(0,0,32,32);sendLatest()}
    timer=window.setTimeout(()=>end('No score received. Check the bridge.'),15000);return
   }
   frame=v.requestVideoFrameCallback(()=>{
    if(closed||ws?.readyState!==WebSocket.OPEN)return
    const w=v.videoWidth,h=v.videoHeight,d=Math.min(w,h)
    ctx.drawImage(v,(w-d)/2,(h-d)/2,d,d,0,0,32,32)
    latest=ctx.getImageData(0,0,32,32)
    sendLatest()
    capture()
   })
  }
  const offline='Bridge unavailable. Run Website.cmd and allow local network access if prompted.'
  try{ws=new WebSocket('ws://127.0.0.1:18737/zta-cnn')}catch{end(offline);return}
  ws.binaryType='arraybuffer'
  timer=window.setTimeout(()=>end('Connection timed out. Check J17 and the bridge.'),65000)
  ws.onopen=()=>ws?.send(pin.trim().toLowerCase())
  ws.onclose=e=>end(e.code===1008?'Pairing failed. Check the code or wait one minute.':e.code===1013?'Board busy. Close the other session and retry.':e.code===1011?'Board self-test or USB transfer failed. Check the bridge window.':offline)
  ws.onmessage=async e=>{
   if(closed)return
   if(e.data==='boot'){status('Configuring FPGA and checking a reference image…');return}
   if(e.data==='ready'){
    clearTimeout(timer)
    status('Board verified · waiting for camera access')
    try{
     if(inputImage){still.src=inputImage;await still.decode();if(closed)return;status('Live image inference · ZedBoard XC7Z020');since=performance.now();capture();return}
     const media=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}},audio:false})
     if(closed){media.getTracks().forEach(t=>t.stop());return}
     stream=media;v.srcObject=media
     media.getVideoTracks()[0].onended=()=>end('Camera disconnected.')
     await v.play()
     if(closed)return
     status('Live · ZedBoard XC7Z020')
     since=performance.now();capture()
    }catch{end('Camera or image unavailable. Check the file or camera permissions.')}
    return
   }
   if(e.data==='primed'&&!primed){primed=true;return}
   const prev=pending.shift()
   if(!primed||!prev||!(e.data instanceof ArrayBuffer)||e.data.byteLength!==10){end('Invalid board response.');return}
   output.putImageData(prev,0,0)
   sendLatest()
   rank(Array.from(new Uint8Array(e.data)))
   n++;total++
   if(inputImage){metrics('10 raw scores from the FPGA');end('Completed on ZedBoard. Session closed.');return}
   const now=performance.now()
   if(now-since>=1000){metrics((1000*n/(now-since)).toFixed(1)+' FPS · '+total+' predictions');since=now;n=0}
  }
 }
 function select(src:string,id:number|null=null){
  rank([]);metrics('');setSample(id);setInputImage(src);status('Enter the bridge code to start.')
  screen.current?.getContext('2d')?.clearRect(0,0,32,32)
 }
 return <section className="benchTop">
  <div className="benchTag">LIVE FPGA INFERENCE &nbsp; / &nbsp; ZEDBOARD · J17</div>
  <div className="benchTabs">
   <button disabled={busy} aria-pressed={sample!==null} onClick={()=>{const pool=samples.filter(x=>x.id!==sample);const x=pool[Math.floor(Math.random()*pool.length)]!;select(x.src,x.id)}}>Random CIFAR-10</button>
   <button disabled={busy} aria-pressed={!!inputImage&&sample===null} onClick={()=>document.getElementById('photo')?.click()}>Upload photo</button>
   <input hidden id="photo" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(!f)return;e.target.value='';const reader=new FileReader();reader.onload=()=>select(String(reader.result));reader.readAsDataURL(f)}}/>
   <button disabled={busy} aria-pressed={!inputImage} onClick={()=>select('')}>Webcam</button>
  </div>
  <p>{sample!==null?'CIFAR-10 test image #'+sample+' from a 30-image sample.':inputImage?'Photo selected. The center square is resized to 32 by 32 pixels.':'Webcam mode. Center one object in the frame.'}</p>
  <div className="flex flex-wrap gap-3 mt-5">
   <input type="password" autoComplete="off" disabled={busy} aria-label="Local pairing code" placeholder="Pairing code" value={pin} onChange={e=>code(e.target.value)} className="rounded-lg bg-white text-ink p-3 w-44"/>
   <button className="cursor-pointer rounded-lg bg-[#8ee4ce] text-ink font-semibold px-5 py-3 disabled:opacity-50" disabled={!busy&&!/^[a-f0-9]{10}$/i.test(pin.trim())} onClick={()=>busy?stop.current():start()}>{busy?'Stop':inputImage?'Classify on FPGA':'Start camera'}</button>
  </div>
  <p role="status">{msg}</p>
  <div className="grid gap-5 md:grid-cols-2">
   {inputImage&&<img src={inputImage} alt="Selected image sent to FPGA" className="aspect-square max-w-full w-96 object-contain"/>}
   <video style={{display:inputImage?'none':'block'}} muted playsInline ref={video} className="aspect-square max-w-full w-96 rounded-xl bg-black object-cover" aria-label="Center crop of the live webcam"/>
   <div>
    {scores.length>0&&<h2 className="text-2xl font-bold">{labels[scores.indexOf(Math.max(...scores))]}</h2>}
    <canvas width="32" height="32" ref={screen} className="pixelated w-24 rounded-md bg-black" aria-label="32 by 32 image for this prediction"/>
    <div className="benchTag mt-3">{rate||'32 × 32 RGB · RAW SCORES'}</div>
    {scores.length?labels.map((label,i)=>({label,s:scores[i]})).sort((a,b)=>b.s-a.s).map(({label,s})=><div className="benchRow" key={label}><span>{label}</span><div><i style={{width:s/255*100+'%'}}/></div><b>{s}</b></div>):<p>Center one object. The board always picks a CIFAR-10 class. Scores are bytes, not percentages.</p>}
   </div>
  </div>
  <details className="mt-4"><summary className="cursor-pointer">Connect your lab board</summary>
   <p>Use the Windows lab kit with Vitis, power the board in JTAG mode and connect PROG J17. Close other debug sessions. Run Website.cmd in the pipeline folder and enter its code here. Start resets the board and replaces its volatile configuration. Allow camera and local network access in Chrome or Edge. Choose the integrated camera in browser settings.</p>
   <p>Only cropped pixels go to the local bridge. No images are saved or uploaded. Stop or switch tabs to end the session. Each new FPGA session loads the bitstream and checks a known image.</p>
  </details>
 </section>
}
