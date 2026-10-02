import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import RepresentativePhoto from "@/app/components/RepresentativePhoto";
import CivicIcon from "@/app/components/CivicIcon";

type Representative = {
  id: string;
  name: string;
  representative_type: string;
  party: string | null;
  phone: string | null;
  email: string | null;
  photo_url: string | null;
  official_website: string | null;
  last_verified_at: string | null;
  ward_id: string | null;
  ward_number: number | null;
  ward_name: string | null;
  assembly_id: string | null;
  assembly_number: number | null;
  assembly_name: string | null;
  parliamentary_id: string | null;
  parliamentary_number: number | null;
  parliamentary_name: string | null;
  office_id: string | null;
  office_name: string | null;
  office_type: string | null;
  office_address: string | null;
  office_phone: string | null;
  office_email: string | null;
  office_website: string | null;
};

const ROLE_LABELS: Record<string, string> = {
  Councillor: "LOCAL REPRESENTATIVE",
  MLA: "STATE REPRESENTATIVE",
  MP: "NATIONAL REPRESENTATIVE",
};

async function getRepresentative(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return null;
  }

  const { data, error } = await supabase.rpc("get_representative_details", {
    representative_uuid: id,
  });

  const representativeData = Array.isArray(data) ? data[0] : data;

  if (error || !representativeData) {
    return null;
  }

  return representativeData as Representative;
}

function formatVerifiedDate(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
}

function formatConstituency(
  prefix: string,
  number: number | null,
  name: string | null
) {
  if (number === null && !name) {
    return "Not available";
  }

  return `${prefix} ${number ?? ""}${name ? ` · ${name}` : ""}`.trim();
}

export default async function RepresentativePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const representative = await getRepresentative(id);

  if (!representative) {
    notFound();
  }

  const roleLabel = ROLE_LABELS[representative.representative_type] || "REPRESENTATIVE";
  const verifiedDate = formatVerifiedDate(representative.last_verified_at);
  const isCouncillor = representative.representative_type === "Councillor";
  const isMla = representative.representative_type === "MLA";
  const isMp = representative.representative_type === "MP";

  return (
    <main className="site-shell">
      <div className="page-wrap detail-page">
        <header className="site-header">
          <Link href="/" className="brand-mark">Mera Pratinidhi</Link>
        </header>

        <Link href="/" className="back-link">← Back to your representatives</Link>

        <section className="detail-hero profile-hero" aria-labelledby="representative-name">
          <RepresentativePhoto name={representative.name} photoUrl={representative.photo_url} />
          <div className="detail-heading">
            <div className="eyebrow">{roleLabel}</div>
            <h1 id="representative-name">{representative.name}</h1>
            <p>{representative.party || "Party information not available"}</p>
            <div className="profile-constituency">{formatProfileConstituency(representative)}</div>
          </div>
        </section>

        <section className="detail-section" aria-labelledby="about-title">
          <div className="section-heading">
            <div className="eyebrow">ABOUT</div>
            <h2 id="about-title">Role and constituency</h2>
          </div>
          <div className="detail-card detail-empty">
            <strong>{roleLabel}</strong>
            <div className="constituency-list">
              {isCouncillor && (
                <>
                  <div>
                    <div className="detail-label">WARD</div>
                    <strong>{formatConstituency("Ward", representative.ward_number, representative.ward_name)}</strong>
                  </div>
                  <div>
                    <div className="detail-label">ASSEMBLY</div>
                    <strong>{formatConstituency("AC", representative.assembly_number, representative.assembly_name)}</strong>
                  </div>
                  <div>
                    <div className="detail-label">PARLIAMENTARY</div>
                    <strong>{formatConstituency("PC", representative.parliamentary_number, representative.parliamentary_name)}</strong>
                  </div>
                </>
              )}
              {isMla && (
                <>
                  <div>
                    <div className="detail-label">ASSEMBLY</div>
                    <strong>{formatConstituency("AC", representative.assembly_number, representative.assembly_name)}</strong>
                  </div>
                  <div>
                    <div className="detail-label">PARLIAMENTARY</div>
                    <strong>{formatConstituency("PC", representative.parliamentary_number, representative.parliamentary_name)}</strong>
                  </div>
                </>
              )}
              {isMp && (
                <div>
                  <div className="detail-label">PARLIAMENTARY</div>
                  <strong>{formatConstituency("PC", representative.parliamentary_number, representative.parliamentary_name)}</strong>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="detail-section" aria-labelledby="contact-title">
          <div className="section-heading">
            <div className="eyebrow">CONTACT</div>
            <h2 id="contact-title">Connect with this representative</h2>
          </div>
          <div className="detail-grid">
            <div className="detail-card">
              <div className="detail-label">PHONE</div>
              {representative.phone ? (
                <a className="detail-value detail-action detail-action-row" href={`tel:${representative.phone}`}><CivicIcon name="phone" size={17} />{representative.phone}</a>
              ) : (
                <strong className="detail-value detail-unavailable">Phone not available</strong>
              )}
            </div>
            <div className="detail-card">
              <div className="detail-label">EMAIL</div>
              {representative.email ? (
                <a className="detail-value detail-action detail-action-row" href={`mailto:${representative.email}`}><CivicIcon name="email" size={17} />{representative.email}</a>
              ) : (
                <strong className="detail-value detail-unavailable">Email not available</strong>
              )}
            </div>
          </div>
        </section>

        {representative.office_id && representative.office_name && (
          <section className="detail-section" aria-labelledby="office-title">
              <div className="section-heading">
                <div className="eyebrow">OFFICE</div>
                <h2 id="office-title">Official office</h2>
              </div>
              <div className="detail-card">
                <div className="detail-label">OFFICE NAME</div>
                <strong className="detail-value">{representative.office_name}</strong>

                {representative.office_address && (
                  <div className="office-field">
                    <div className="detail-label">ADDRESS</div>
                    <div className="detail-value">{representative.office_address}</div>
                  </div>
                )}

                {representative.office_phone && (
                  <div className="office-field">
                    <div className="detail-label">PHONE</div>
                    <a className="detail-value detail-action detail-action-row" href={`tel:${representative.office_phone}`}>
                      <CivicIcon name="phone" size={17} />
                      {representative.office_phone}
                    </a>
                  </div>
                )}

                {representative.office_email && (
                  <div className="office-field">
                    <div className="detail-label">EMAIL</div>
                    <a className="detail-value detail-action detail-action-row" href={`mailto:${representative.office_email}`}>
                      <CivicIcon name="email" size={17} />
                      {representative.office_email}
                    </a>
                  </div>
                )}

                {representative.office_website && (
                  <div className="office-field">
                    <div className="detail-label">WEBSITE</div>
                    <a
                      className="detail-value detail-action"
                      href={representative.office_website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <CivicIcon name="external" size={17} /> Visit office website
                    </a>
                  </div>
                )}
              </div>
          </section>
        )}

        <section className="detail-section" aria-labelledby="official-title">
          <div className="section-heading">
            <div className="eyebrow">OFFICIAL INFORMATION</div>
            <h2 id="official-title">Verified public details</h2>
          </div>
          <div className="detail-card">
            <div className="detail-label">OFFICIAL WEBSITE</div>
            {representative.official_website ? (
              <a
                className="detail-value detail-action"
                href={representative.official_website}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit official website <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <strong className="detail-value detail-unavailable">Official website not available</strong>
            )}
          </div>
        </section>

        <section className="verification-note verification-card" aria-label="Verification information">
          <span className="verification-mark"><CivicIcon name="check" size={14} /></span>
          <span><strong>Verified public information</strong><small>{verifiedDate ? `Last verified ${verifiedDate}` : "Verification date not available"}</small></span>
        </section>
        <p className="site-footer">Representative information from verified Mera Pratinidhi records.</p>
      </div>
    </main>
  );
}

function formatProfileConstituency(representative: Representative) {
  if (representative.representative_type === "Councillor") {
    return formatConstituency("Ward", representative.ward_number, representative.ward_name);
  }
  if (representative.representative_type === "MLA") {
    return formatConstituency("AC", representative.assembly_number, representative.assembly_name);
  }
  return formatConstituency("PC", representative.parliamentary_number, representative.parliamentary_name);
}
