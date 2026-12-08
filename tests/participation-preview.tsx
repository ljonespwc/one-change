// Local review entry only. Not imported by the application or hosted build.
import {StrictMode,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ParticipationProgress} from '../src/ParticipationProgress';
import type {Participation} from '../src/comparison';
import '../src/styles.css';
import '../src/participation.css';
const initial:Participation={votesGiven:12,opinionCounts:[0,0,12,0,0],unlocked:true,progressToNextTarget:2,activeLook:{id:'review',total:32,feedLimit:110}};
function Preview(){
 const [value,setValue]=useState(initial);
 function give(){setValue(old=>{
  const progress=(old.progressToNextTarget+1)%5;
  return {...old,votesGiven:old.votesGiven+1,progressToNextTarget:progress,activeLook:old.activeLook?{...old.activeLook,feedLimit:Math.min(200,old.activeLook.feedLimit+(progress===0?5:0))}:null};
 });}
 return <main style={{width:'min(944px, calc(100% - 36px))',margin:'48px auto'}}>
  <ParticipationProgress compact value={value} onCreate={()=>setValue(initial)}/>
  <div style={{marginTop:48,paddingTop:20,borderTop:'1px solid #e1e6f3',display:'flex',gap:16,alignItems:'center',flexWrap:'wrap'}}>
   <button className="primary" onClick={give} disabled={!value.activeLook || value.activeLook.feedLimit===200}>Give one opinion</button>
   <button className="text-button" onClick={()=>setValue(initial)}>Reset</button>
   <label style={{fontSize:13}}>Show state <select aria-label="Show state" value="" onChange={e=>{
    if(e.target.value==='maximum')setValue({...initial,activeLook:{id:'maximum',total:189,feedLimit:195},progressToNextTarget:4});
    if(e.target.value==='unlock')setValue({...initial,unlocked:false,votesGiven:6,activeLook:null});
    if(e.target.value==='unlocked')setValue({...initial,activeLook:null});
    if(e.target.value==='progress')setValue(initial);
   }}><option value="" disabled>Choose…</option><option value="progress">In progress</option><option value="maximum">One away from maximum</option><option value="unlock">First-upload unlock</option><option value="unlocked">No live change</option></select></label>
  </div>
  <p style={{fontSize:12,color:'var(--muted)',marginTop:16}}>Local preview controls. These example counts do not change your account or cast real votes.</p>
 </main>;
}
if(import.meta.env.DEV && ['127.0.0.1','localhost'].includes(location.hostname))createRoot(document.getElementById('root')!).render(<StrictMode><Preview/></StrictMode>);
