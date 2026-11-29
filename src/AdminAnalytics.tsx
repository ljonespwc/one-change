import { useEffect, useState } from 'react';
import { ArrowClockwise, ChartBar, Users, ChatCircleDots, Images, ShoppingBag } from '@phosphor-icons/react';
import { readResponse, RequestError } from './comparison';
import type { AdminAnalytics as Analytics, ActivityMetric } from './adminTypes';

const metrics = [
  { key: 'accounts', label: 'New accounts', icon: Users, detail: 'Verified accounts created' },
  { key: 'votes', label: 'Unique votes', icon: ChatCircleDots, detail: 'One per person, per change' },
  { key: 'uploads', label: 'Change uploads', icon: Images, detail: 'Published member changes' },
  { key: 'purchases', label: 'Purchases', icon: ShoppingBag, detail: 'Completed live payments' },
] as const;
const count = (value: number) => value.toLocaleString();
const date = (value: string) => new Date(`${value}T12:00:00Z`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(1, ...values);
  const points = values.map((value, index) => `${index * 240 / (values.length - 1)},${42 - value / max * 36}`).join(' ');
  return <svg className="admin-sparkline" viewBox="0 0 240 48" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 42H240" className="admin-sparkline-base" />
    <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
  </svg>;
}

export function AdminAnalytics({ onDenied }: { onDenied: (denied: boolean) => void }) {
  const [days, setDays] = useState<7 | 30 | 90>(30), [revision, setRevision] = useState(0);
  const [data, setData] = useState<Analytics | null>(null), [loading, setLoading] = useState(true), [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setData(null); setError('');
    fetch(`/api/admin/analytics?days=${days}`, { signal: controller.signal }).then(readResponse<Analytics>)
      .then(setData).catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        if (cause instanceof RequestError && [401, 403].includes(cause.status)) onDenied(true);
        else setError('Activity couldn’t be loaded. Please try again.');
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [days, revision, onDenied]);

  const change = (key: ActivityMetric) => {
    if (!data) return '—';
    const difference = data.current[key] - data.previous[key];
    return difference === 0 ? 'Same as previous period' : `${count(Math.abs(difference))} ${difference > 0 ? 'more' : 'fewer'} than previous period`;
  };
  return <section className="admin-analytics" aria-labelledby="activity-title" aria-busy={loading}>
    <div className="admin-activity-heading">
      <div><h2 id="activity-title"><ChartBar size={26} weight="duotone" />Activity at a glance</h2><p>See how OneChange is growing and being used.</p></div>
      <div className="admin-activity-controls"><label className="sr-only" htmlFor="activity-range">Activity period</label><select id="activity-range" value={days} onChange={event => setDays(Number(event.target.value) as 7 | 30 | 90)}>
        <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
      </select><button className="text-button" disabled={loading} onClick={() => setRevision(value => value + 1)}><ArrowClockwise size={18} />{loading ? 'Refreshing…' : 'Refresh'}</button></div>
    </div>
    {error ? <p className="error admin-message" role="alert">{error} <button className="text-button" onClick={() => setRevision(value => value + 1)}>Try again</button></p> : <>
      <p className="admin-activity-period" role="status">{data ? `${date(data.from)}–${date(data.through)} · Vancouver time · Today so far` : 'Loading activity…'}</p>
      <div className="admin-metrics">{metrics.map(({ key, label, icon: Icon, detail }) => <article className={`admin-metric admin-metric-${key}`} key={key}>
        <div className="admin-metric-label"><h3>{label}</h3><Icon size={23} weight="duotone" /></div>
        <strong className="admin-metric-value">{data ? count(data.current[key]) : '—'}</strong>
        <p className="admin-metric-detail">{key === 'votes' && data ? `From ${count(data.voters)} ${data.voters === 1 ? 'person' : 'people'}` : detail}</p>
        {data && <Sparkline values={data.daily.map(day => day[key])} />}
        <p className="admin-metric-change">{change(key)}</p>
        <p className="admin-metric-lifetime">All time <strong>{data ? count(data.total[key]) : '—'}</strong></p>
      </article>)}</div>
      {data && <>
        <p className="admin-activity-note">Compared with the previous {days} calendar days. Each chart shows daily activity on its own scale.</p>
        <details className="admin-activity-daily"><summary>Daily breakdown</summary><div className="admin-activity-scroll" tabIndex={0} role="region" aria-label="Daily activity table">
          <table><caption className="sr-only">Daily activity in Vancouver time, most recent first</caption><thead><tr><th scope="col">Date</th>{metrics.map(metric => <th scope="col" key={metric.key}>{metric.label}</th>)}</tr></thead>
            <tbody>{[...data.daily].reverse().map(day => <tr key={day.date}><th scope="row"><time dateTime={day.date}>{date(day.date)}{day.date === data.through ? ' (today)' : ''}</time></th>{metrics.map(metric => <td key={metric.key}>{count(day[metric.key])}</td>)}</tr>)}</tbody>
          </table></div></details>
        <details className="admin-activity-definitions"><summary>What these numbers mean</summary><ul>
          <li><strong>New accounts:</strong> verified accounts, counted on the date they were created.</li>
          <li><strong>Unique votes:</strong> one saved opinion per person per change. Editing an opinion doesn’t add a vote. Illustrative starter counts are excluded.</li>
          <li><strong>Change uploads:</strong> published member changes, including later replacements and closed changes. Drafts and seeded examples are excluded.</li>
          <li><strong>Purchases:</strong> live payments confirmed by the app, counted when confirmation was first saved. Pending, failed and sandbox checkouts are excluded. A refund doesn’t erase the original purchase.</li>
        </ul><p>Counts come from saved app records. Page views and visitor funnels are available in PostHog.</p></details>
        <p className="admin-activity-updated">Updated {new Date(data.updatedAt).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: data.timezone })} Vancouver time</p>
      </>}
    </>}
  </section>;
}
