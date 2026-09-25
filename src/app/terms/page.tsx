import type { Metadata } from "next";
import { ExternalLink, LegalPage } from "@/app/legal-content";

export const metadata: Metadata = {
  title: "Terms of Use & Disclaimer | Mera Pratinidhi",
  description: "Terms and civic-information disclaimer for Mera Pratinidhi.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="TERMS / DISCLAIMER"
      title="Mera Pratinidhi Terms of Use & Disclaimer"
      intro="These terms describe the intended use of Mera Pratinidhi, an independent civic-information project. They are product information, not legal advice."
      sections={[
        {
          title: "About the service",
          children: <p>Mera Pratinidhi helps people find public representative information relevant to a location in Delhi. The service can use browser location or an address search to resolve civic and electoral geography.</p>,
        },
        {
          title: "Informational purpose",
          children: <p>Information is provided for general civic and informational purposes. It is not legal, electoral, governmental, political, or professional advice, and it should not be the only basis for a time-sensitive decision.</p>,
        },
        {
          title: "Representative information",
          children: <p>The service may display names, parties, constituency context, contact details, office information, verification dates, and links to official websites. A missing field does not necessarily mean that the information does not exist elsewhere.</p>,
        },
        {
          title: "Data sources and verification",
          children: <><p>Representative information may come from documented government and public sources, including relevant Delhi State Election Commission material, Municipal Corporation of Delhi material, Delhi Legislative Assembly material, Digital Sansad or Parliament material, and other documented public sources where applicable. Source information may be shown on representative profiles or in the administration workflow.</p><p>Information can change. Users should verify important or current details using the relevant official source.</p></>,
        },
        {
          title: "No guarantee of completeness or currentness",
          children: <p>Mera Pratinidhi does not guarantee that every record is complete, current, error-free, or available for every location. A location may fall outside the currently supported geography or may not have every level of representative data.</p>,
        },
        {
          title: "External websites and services",
          children: <><p>The service may link to official representative, office, source, Nominatim, and OpenStreetMap pages. External websites and services are operated independently and have their own terms, privacy practices, availability, and content.</p><p>Address searches may use <ExternalLink href="https://nominatim.org/">Nominatim</ExternalLink> with OpenStreetMap data. Attribution is provided under the relevant OpenStreetMap terms; see <ExternalLink href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</ExternalLink>. Not all Mera Pratinidhi geographic or constituency datasets come from OpenStreetMap.</p></>,
        },
        {
          title: "Independent civic project",
          children: <p>Mera Pratinidhi is independent and does not, unless separately documented, represent or speak for the Government of NCT of Delhi, MCD, the Delhi State Election Commission, the Delhi Legislative Assembly, Parliament of India, the Election Commission of India, any political party, or any individual representative. Nothing on the service should be read as government or political endorsement.</p>,
        },
        {
          title: "User responsibilities",
          children: <p>Use the location and search features lawfully and provide search information that you are comfortable sending to the relevant service. Do not attempt to interfere with the application, bypass access controls, or treat displayed information as a substitute for checking an official source.</p>,
        },
        {
          title: "Intellectual property and third-party rights",
          children: <p>Mera Pratinidhi branding and application content belong to their respective rights holders. Government, public-source, OpenStreetMap, representative, and external website content remains subject to the rights and terms applicable to those sources. OpenStreetMap data is available under the Open Database License (ODbL) where relevant.</p>,
        },
        {
          title: "Availability and changes",
          children: <p>The service, supported geography, data sources, and external links may change or become temporarily unavailable. Features may be updated, suspended, or removed as the project develops.</p>,
        },
        {
          title: "Disclaimer of warranties",
          children: <p>To the extent permitted by applicable law, Mera Pratinidhi is provided on an informational, available-when-served basis without a promise that it will be uninterrupted, complete, accurate, or suitable for a particular purpose.</p>,
        },
        {
          title: "Limitation of responsibility",
          children: <p>To the extent permitted by applicable law, the project and its contributors are not responsible for decisions made solely from displayed information, changes made by external sources or representatives, external website content, or interruptions in connected services. This statement does not remove rights that cannot lawfully be excluded.</p>,
        },
        {
          title: "Changes to these terms",
          children: <p>These terms may be updated as the service changes. The current version is the version published on this page.</p>,
        },
        {
          title: "Contact information",
          children: <p>For questions, feedback, or privacy-related requests, contact us at <a href="mailto:mannusaini435@gmail.com">mannusaini435@gmail.com</a>.</p>,
        },
      ]}
    />
  );
}
