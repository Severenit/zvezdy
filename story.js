import {Muxer,ArrayBufferTarget} from './vendor/mp4-muxer.js'

const seconds=12,fps=24,width=720,height=1280
const us=t=>Math.round(t*1000000)
const tau=2*Math.PI

// Frames are AAC-LC, stereo, 48 kHz, with 7-byte ADTS headers.
// Drop the encoder priming frame and trim the final sample to the video.
export function soundtrack(muxer,bytes){
 let index=-1
 for(let p=0;p<bytes.length;){
  if(bytes[p]!==255||(bytes[p+1]&0xf7)!==0xf1||bytes[p+2]!==0x4c||(bytes[p+3]>>6)!==2)throw Error('audio format')
  const size=((bytes[p+3]&3)<<11)|(bytes[p+4]<<3)|(bytes[p+5]>>5)
  if(size<=7||p+size>bytes.length)throw Error('audio size')
  const start=us(index*1024/48000)
  const end=Math.min(us((index+1)*1024/48000),us(seconds))
  if(start>=0&&start<end)muxer.addAudioChunkRaw(bytes.subarray(p+7,p+size),'key',start,end-start)
  p+=size
  index++
 }
 if(index*1024<seconds*48000)throw Error('audio short')
}

function spark(c,x,y,size,alpha){
 c.save();c.translate(x,y);c.globalAlpha=alpha
 c.fillStyle='#ffedb9';c.shadowColor='#ffce79';c.shadowBlur=12
 c.beginPath();c.moveTo(0,-size)
 for(let j=0;j<4;j++){c.quadraticCurveTo(size*.08,-size*.08,size,0);c.rotate(Math.PI/2)}
 c.fill();c.restore()
}
export function stardust(c,t){
 c.save()
 for(let n=0;n<40;n++){
  const y=45+(n*491)%1830
  const edge=22+(n*47)%(y>870?23:110)
  const x=y<145||y>1730?40+(n*131)%1000:(n%2?edge:1080-edge)
  const glow=.5+.5*Math.cos(tau*(n*.381+t*(3+n%3)/seconds))
  spark(c,x,y+7*Math.sin(t*tau/seconds+n),3+(n%5+1)*glow*2,.15+.8*glow)
 }
 for(const [x,y,phase] of [[540,168,0],[193,314,1],[884,702,2]]){
  const light=(.5+.5*Math.cos(Math.PI*t+phase))**3
  spark(c,x,y,10+19*light,.12+.85*light)
 }
 const u=(t-5.5)/1.45
 if(u>0&&u<1){
  const x=1010-u*940,y=50+u*230
  const tail=c.createLinearGradient(x,y,x+180,y-44)
  tail.addColorStop(0,'#ffecb9');tail.addColorStop(1,'#ffcb7200')
  c.globalAlpha=Math.sin(u*Math.PI);c.strokeStyle=tail;c.lineWidth=3
  c.beginPath();c.moveTo(x,y);c.lineTo(x+180,y-44);c.stroke()
  spark(c,x,y,14,c.globalAlpha)
 }
 c.restore()
}

export async function makeStory(card,signal,progress){
 const config={codec:'avc1.42001f',width,height,bitrate:3400000,framerate:fps,latencyMode:'realtime',avc:{format:'avc'}}
 if(!window.VideoEncoder||!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('codec')
 const response=await fetch(new URL('./starlight.aac',import.meta.url),{signal})
 if(!response.ok)throw Error('music')
 const music=new Uint8Array(await response.arrayBuffer())
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 const c=canvas.getContext('2d',{alpha:false})
 c.scale(width/1080,height/1920)
 const target=new ArrayBufferTarget()
 const muxer=new Muxer({target,video:{codec:'avc',width,height,frameRate:fps},audio:{codec:'aac',sampleRate:48000,numberOfChannels:2},fastStart:'in-memory'})
 soundtrack(muxer,music)
 let problem
 const encoder=new VideoEncoder({
  output(chunk,meta){try{muxer.addVideoChunk(chunk,meta)}catch(err){problem=err}},
  error(err){problem=err}
 })
 try{
  encoder.configure(config)
  for(let n=0;n<seconds*fps;n++){
   signal.throwIfAborted()
   if(problem)throw problem
   c.drawImage(card,0,0)
   stardust(c,n/fps)
   const frame=new VideoFrame(canvas,{timestamp:us(n/fps),duration:us((n+1)/fps)-us(n/fps)})
   try{encoder.encode(frame,{keyFrame:n%(fps*3)===0})}finally{frame.close()}
   if(n%8===0){
    progress(Math.round(n*100/(fps*seconds)))
    await new Promise(resolve=>setTimeout(resolve,0))
   }
   if(encoder.encodeQueueSize>12)await encoder.flush()
  }
  await encoder.flush()
  if(problem)throw problem
  signal.throwIfAborted()
  muxer.finalize()
  return new Blob([target.buffer],{type:'video/mp4'})
 }finally{if(encoder.state!=='closed')encoder.close()}
}
