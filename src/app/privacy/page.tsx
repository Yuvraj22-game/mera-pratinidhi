import type { Metadata } from "next";
import { ExternalLink, LegalPage } from "@/app/legal-content";

export const metadata: Metadata = {
  title: "Privacy Policy | Mera Pratinidhi",
  description: "How Mera Pratinidhi handles location searches, public civic information, and admin access.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="PRIVACY POLICY"
      title="Privacy Policy"
      intro="This page explains what information Mera Pratinidhi handles when you use its public representative finder and its separate administration area. It describes the behavior implemented in the current application and is not legal advice."
      sections={[
        {
          title: "What Mera Pratinidhi does",
          children: <p>Mera Pratinidhi is a Delhi-focused civic-information platform. It uses a location or address search to identify the relevant ward, assembly, and parliamentary context, then displays representative information associated with that context.</p>,
        },
        {
          title: "Information you provide",
          children: <>
            <p>You may provide an address, locality, landmark, or PIN code in the public search field. The application also receives representative and constituency information from its connected data services.</p>
            <p>The separate administration area accepts an administrator&apos;s email and password through Supabase Auth. Public visitors are not asked to create an account to use the representative finder.</p>
          </>,
        },
        {
          title: "Location and address searches",
          children: <>
            <p>When you choose <strong>Use my location</strong>, the browser&apos;s geolocation permission flow supplies latitude and longitude to the application. The coordinates are used to request a supported representative result. The public interface does not request continuous or background location access.</p>
            <p>When you submit an address search, the search text is sent to the application&apos;s geocoding route. The application first attempts its internal ward-name lookup. When that does not resolve the search, the route may send the query to Nominatim, using OpenStreetMap data, to obtain a location result. The first returned location is then used for the representative lookup.</p>
            <p>The current public interface displays a resolved place name when address search succeeds. It does not display raw latitude and longitude to you.</p>
          </>,
        },
        {
          title: "How information is used",
          children: <p>Location coordinates and search results are used to resolve the civic geography relevant to the request. Representative information is used to display public civic context and profile details. Administrator authentication and access checks are used to protect the administration area.</p>,
        },
        {
          title: "Third-party services",
          children: <>
            <p>The application uses Supabase for its connected data and authentication services. The current code uses a public/publishable client configuration in the browser; database access controls remain the responsibility of the configured backend policies.</p>
            <p>External address lookup may use <ExternalLink href="https://nominatim.org/">Nominatim</ExternalLink> and OpenStreetMap. Requests to those services are subject to their own terms, privacy practices, and usage policies. See the <ExternalLink href="https://www.openstreetmap.org/copyright">OpenStreetMap copyright and attribution page</ExternalLink>.</p>
          </>,
        },
        {
          title: "Representative and public civic information",
          children: <p>Representative, constituency, office, and source information is assembled from public, government, and other documented sources connected to the project. Records may change and may not always be complete or current. Profile pages may link to official external websites.</p>,
        },
        {
          title: "Data retention and storage",
          children: <p>The application code does not define a public-user retention schedule. Representative records and administrator-managed profile fields are stored in the connected Supabase-backed application data service. Location and search requests are passed to the services described above; this page does not claim that those services retain or delete request data on a particular schedule. Their own policies apply.</p>,
        },
        {
          title: "Cookies and similar technologies",
          children: <p>No analytics, advertising, or tracking integration is present in the application source inspected for this page. The browser, Next.js, Supabase Auth, or linked third-party services may use their own storage or similar technologies as part of delivering the service. The public representative finder does not present a separate cookie preference tool at this time.</p>,
        },
        {
          title: "Security",
          children: <p>The administration area uses Supabase Auth and an administrator membership check, while database access is governed by the configured row-level security model. No security practice is guaranteed by this page beyond the controls implemented and configured for the application. Do not submit information that you do not want sent to the relevant service.</p>,
        },
        {
          title: "Children's privacy",
          children: <p>The service is a general civic-information website and is not directed specifically at children. We have not designed the public finder to request a child&apos;s personal information. Parents or guardians should guide children&apos;s use of location and address features.</p>,
        },
        {
          title: "Changes to this policy",
          children: <p>This policy may be updated when the application&apos;s data flows or services change. The effective information is the version published on this page.</p>,
        },
        {
          title: "Contact information",
          children: <p>For questions, feedback, or privacy-related requests, contact us at <a href="mailto:mannusaini435@gmail.com">mannusaini435@gmail.com</a>.</p>,
        },
      ]}
    />
  );
}
