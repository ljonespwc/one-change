import { useSyncExternalStore } from 'react';
import { adChoice, chooseAdMeasurement, measurementSnapshot, subscribeMeasurement } from './adMeasurement';
import './ad-measurement.css';

export function AdMeasurementChoice() {
  const snapshot = useSyncExternalStore(subscribeMeasurement,measurementSnapshot);
  if (!snapshot.startsWith('enabled:')) return null;
  const choice=adChoice(),eligible=snapshot.includes(':eligible:');
  return <div className="ad-measurement-settings">
    <details>
      <summary>Privacy &amp; ad measurement</summary>
      <section className="ad-measurement-notice" aria-labelledby="ad-measurement-title">
        <h2 id="ad-measurement-title">Your privacy choices</h2>
        <p>For U.S. visits, we use Meta to understand which Facebook and Instagram ads bring people to OneChange. We share page visits and actions such as signing up or posting a change, along with ad-click and browser identifiers and your IP address. We don’t send your email, photos, opinions or profile answers.</p>
        <p>You can turn this off without affecting voting or any other feature. Your choice is saved in this browser. We also honor Global Privacy Control and Do Not Track. <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer">Meta’s privacy policy</a></p>
        <p>We use PostHog separately to understand how people use OneChange, including visits, voting, signup, publishing and sharing. This ad setting controls Meta measurement.</p>
        {choice==='blocked' ? <p role="status">Meta measurement is off because of your browser’s privacy setting.</p> : !eligible ? <p role="status">Meta measurement is off for your location.</p> : <div className="ad-measurement-actions">
          <p role="status">Meta measurement is {choice==='allow'?'on':'off'}.</p>
          <button onClick={()=>chooseAdMeasurement(choice==='allow'?'deny':'allow')}>{choice==='allow'?'Do not sell or share my information':'Turn on ad measurement'}</button>
        </div>}
      </section>
    </details>
  </div>;
}
