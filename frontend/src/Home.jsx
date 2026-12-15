import { ArrowRight, CircuitBoard, ClipboardList, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';

const examples = [
  { title: 'Intake scanner offline', category: 'High severity', status: 'Open', tone: 'open', Icon: ScanLine },
  { title: 'Door reader fault', category: 'Medium severity', status: 'Resolved', tone: 'resolved', Icon: CircuitBoard }
];

export default function Home({ signedIn }) {
  return (
    <section className="home">
      <div className="home-copy">
        <h1>Track incidents<br className="desktop-break" /> <span>in one place.</span></h1>
        <p>
          Report operational issues and keep a record of what happened, how severe it was, and where it stands.
          Your incident list is private to your account.
        </p>
        <Link className="button button-primary" to={signedIn ? '/incidents' : '/signin'}>
          {signedIn ? 'Open incidents' : 'Sign in to report an incident'} <ArrowRight size={18} />
        </Link>
      </div>
      <figure className="home-visual">
        <div className="preview">
          <figcaption className="preview-heading">
            <span className="icon-tile"><ClipboardList size={21} /></span>
            <div><strong>Incident list</strong><span>Example records</span></div>
          </figcaption>
          <ul>
            {examples.map(({ title, category, status, tone, Icon }) => (
              <li key={title}>
                <span className="preview-row-icon"><Icon size={18} /></span>
                <div><strong>{title}</strong><span>{category}</span></div>
                <span className={`badge ${tone}`}>{status}</span>
              </li>
            ))}
          </ul>
        </div>
      </figure>
    </section>
  );
}
