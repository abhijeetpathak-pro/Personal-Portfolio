import { Link } from "wouter";
import { certificates } from "@/data/portfolio";

export default function CertificateDetailPage({ slug }: { slug?: string }) {
  const certificate = certificates.find(item => item.slug === slug);
  const certificateDate = certificate && "date" in certificate ? certificate.date : undefined;
  document.title = certificate ? `${certificate.title} — Abhijeet Pathak` : "Certificate not found — Abhijeet Pathak";
  if (!certificate) return <div className="inner-page container"><div className="page-intro"><span className="eyebrow">NOT FOUND</span><h1>Certificate not found.</h1><Link className="back-link" href="/certificates">← All certificates</Link></div></div>;
  return (
    <div className="inner-page container certificate-detail-page">
      <Link className="back-link" href="/certificates">← All certificates</Link>
      <div className="certificate-detail-layout">
        <div className="certificate-detail-art"><img src={certificate.image} alt={`${certificate.title} certificate scan`} /></div>
        <div className="certificate-detail-copy"><span className="eyebrow">{certificate.focus.toUpperCase()}</span><h1>{certificate.title}</h1><p className="issuer-large">Issued by <strong>{certificate.issuer}</strong></p><div className="evidence-block"><h2>About this credential</h2><p>{certificate.description}</p></div><div className="evidence-block"><h2>Verified information</h2><p>{certificateDate ? `The supplied scan is displayed above. Visible certificate date: ${certificateDate}. Check the scan for any additional printed verification details.` : "The supplied scan is displayed above. No issue date is visible on the scan; check it for any additional printed verification details."}</p></div><a className="button button-secondary" href={certificate.file} target="_blank" rel="noreferrer">Open original certificate PDF <span aria-hidden="true">↗</span></a><a className="button button-primary" href="/#contact">Ask about this credential <span aria-hidden="true">↗</span></a></div>
      </div>
    </div>
  );
}
