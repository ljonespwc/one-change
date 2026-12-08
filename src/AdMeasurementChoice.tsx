import { useState, useSyncExternalStore } from 'react';
import { adChoice, chooseAdMeasurement, measurementSnapshot, subscribeMeasurement } from './adMeasurement';
import './ad-measurement.css';

export function AdMeasurementChoice() {
  const snapshot = useSyncExternalStore(subscribeMeasurement,measurementSnapshot);
  const [editing,setEditing] = useState(false);
  if (!snapshot.startsWith('enabled:')) return null;
  const choice=adChoice(),show=choice==='unset'||editing;
  return <div className="ad-measurement-settings">
    <button className="text-button" onClick={()=>setEditing(true)}>Ad measurement settings</button>
    {show && <section className="ad-measurement-notice" aria-labelledby="ad-measurement-title">
      <h2 id="ad-measurement-title">Help us learn which ads work?</h2>
      <p>With your permission, we share page visits and actions such as signing up or posting a change with Meta. This includes ad-click and browser identifiers and your IP address. We don’t send your email, photos, opinions or profile answers.</p>
      <p>Your choice won’t affect voting. You can change it here any time. <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">Meta’s privacy policy</a></p>
      {choice==='blocked' ? <p>Your browser has requested that we turn ad measurement off.</p> : <div className="ad-measurement-actions">
        <button className="primary" onClick={()=>{chooseAdMeasurement('allow');setEditing(false);}}>Allow ad measurement</button>
        <button onClick={()=>{chooseAdMeasurement('deny');setEditing(false);}}>{choice==='allow'?'Turn off':'No thanks'}</button>
      </div>}
      {editing && <button className="text-button" onClick={()=>setEditing(false)}>Close settings</button>}
    </section>}
  </div>;
}
