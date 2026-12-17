import { Route, Switch } from "wouter";
import { SiteLayout } from "@/components/SiteLayout";
import CertificatesPage from "@/pages/Certificates";
import CertificateDetailPage from "@/pages/CertificateDetail";
import HomePage from "@/pages/Home";
import NotFoundPage from "@/pages/NotFound";
import ProjectsPage from "@/pages/Projects";
import SkillsPage from "@/pages/Skills";

export default function App() {
  return (
    <Switch>
      <Route path="/">
        <SiteLayout><HomePage /></SiteLayout>
      </Route>
      <Route path="/skills">
        <SiteLayout><SkillsPage /></SiteLayout>
      </Route>
      <Route path="/projects">
        <SiteLayout><ProjectsPage /></SiteLayout>
      </Route>
      <Route path="/certificates">
        <SiteLayout><CertificatesPage /></SiteLayout>
      </Route>
      <Route path="/certificates/:slug">
        {params => <SiteLayout><CertificateDetailPage slug={params.slug} /></SiteLayout>}
      </Route>
      <Route>
        <SiteLayout><NotFoundPage /></SiteLayout>
      </Route>
    </Switch>
  );
}
