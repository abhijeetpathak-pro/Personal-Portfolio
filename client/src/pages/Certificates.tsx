import { Link } from "wouter";
import { certificates } from "@/data/portfolio";

export default function CertificatesPage() {
  document.title = "Certificates — Abhijeet Pathak";
  return (
    <div className="inner-page container">
      <div className="page-intro"><span className="eyebrow">CERTIFICATES & COURSES</span><h1>Learning that keeps <em>moving.</em></h1><p>{certificates.length} certificates, each with its supplied scan shown below and the original PDF on its detail page. This includes 11 resume-listed courses, two additional AI certificates, and the Coding Ninjas project-participation certificate.</p><Link className="back-link" href="/">← Back to portfolio</Link></div>
      <div className="certificate-grid">
        {certificates.map((certificate, index) => (
          <Link href={`/certificates/${certificate.slug}`} className="certificate-card" key={certificate.slug}>
            <div className="certificate-art">
              <img className="certificate-card-image" src={certificate.image} alt="" loading={index < 3 ? "eager" : "lazy"} decoding="async" />
              <span className="certificate-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              {"newlyAdded" in certificate && certificate.newlyAdded ? <span className="certificate-new-label">NEW</span> : null}
            </div>
            <div className="certificate-card-body"><span className="issuer-label">{certificate.issuer}</span><h2>{certificate.title}</h2><p>{certificate.focus}</p><span className="text-link">View details <span aria-hidden="true">↗</span></span></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
