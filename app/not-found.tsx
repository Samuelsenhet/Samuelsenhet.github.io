import { Footer } from '@/components/Footer';
import { PageLink } from '@/components/Turn';

export default function NotFound() {
  return (
    <div className="page">
      <div className="in">
        <h1 className="h" tabIndex={-1}>
          This page does not exist
        </h1>
        <p className="lead">The link is wrong or the page has moved. The work is all reachable from one place.</p>
        <PageLink href="/work/" className="btn">
          Go to the work
        </PageLink>
        <Footer />
      </div>
    </div>
  );
}
