"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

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
  source_id: string | null;
  contact_source_id: string | null;
};

type Source = {
  id: string;
  name: string | null;
  url: string | null;
  source_type: string | null;
  notes: string | null;
};

type ProfileDetails = Representative & {
  ward_number: number | null;
  ward_name: string | null;
  assembly_number: number | null;
  assembly_name: string | null;
  parliamentary_number: number | null;
  parliamentary_name: string | null;
};

type Filter = "all" | "Councillor" | "MLA" | "MP";
type MissingFilter = "none" | "phone" | "email";
type VerificationFilter = "all" | "phone" | "email" | "website" | "never";

type SourceMap = Record<string, Source>;

const emptyStats = {
  total: 0,
  councillors: 0,
  mlas: 0,
  mps: 0,
  missingPhone: 0,
  missingEmail: 0,
  missingWebsite: 0,
  neverVerified: 0,
};

async function isAdmin(userId: string) {
  const byUserId = await supabase.from("admin_users").select("*").eq("user_id", userId).maybeSingle();
  if (!byUserId.error && byUserId.data) return true;

  const byId = await supabase.from("admin_users").select("*").eq("id", userId).maybeSingle();
  return !byId.error && Boolean(byId.data);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [representatives, setRepresentatives] = useState<Representative[]>([]);
  const [sources, setSources] = useState<SourceMap>({});
  const [selected, setSelected] = useState<ProfileDetails | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<Filter>("all");
  const [missingFilter, setMissingFilter] = useState<MissingFilter>("none");
  const [verificationFilter, setVerificationFilter] = useState<VerificationFilter>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      if (!(await isAdmin(user.id))) {
        if (active) {
          setAccessDenied(true);
          setLoading(false);
        }
        return;
      }

      const { data, error: representativesError } = await supabase
        .from("representatives")
        .select("id, name, representative_type, party, phone, email, photo_url, official_website, last_verified_at, source_id, contact_source_id")
        .order("name");

      if (!active) return;
      if (representativesError) {
        setError("We couldn't load representatives right now. Please try again.");
      } else {
        setEmail(user.email || "");
        setRepresentatives((data || []) as Representative[]);

        const { data: sourceData } = await supabase
          .from("sources")
          .select("id, name, url, source_type, notes");
        const sourceEntries = (sourceData || []).map((source) => [source.id, source as Source] as const);
        setSources(Object.fromEntries(sourceEntries));
      }
      setLoading(false);
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [router]);

  const stats = useMemo(() => representatives.reduce((summary, representative) => {
    summary.total += 1;
    if (representative.representative_type === "Councillor") summary.councillors += 1;
    if (representative.representative_type === "MLA") summary.mlas += 1;
    if (representative.representative_type === "MP") summary.mps += 1;
    if (isMissing(representative.phone)) summary.missingPhone += 1;
    if (isMissing(representative.email)) summary.missingEmail += 1;
    if (isMissing(representative.official_website)) summary.missingWebsite += 1;
    if (!representative.last_verified_at) summary.neverVerified += 1;
    return summary;
  }, { ...emptyStats }), [representatives]);

  const filteredRepresentatives = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return representatives.filter((representative) => {
      const matchesSearch = !normalizedSearch || [representative.name, representative.party, representative.email]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(normalizedSearch));
      const matchesType = typeFilter === "all" || representative.representative_type === typeFilter;
      const matchesMissing = missingFilter === "none"
        || (missingFilter === "phone" && isMissing(representative.phone))
        || (missingFilter === "email" && isMissing(representative.email));
      return matchesSearch && matchesType && matchesMissing;
    });
  }, [representatives, search, typeFilter, missingFilter]);

  const verificationQueue = useMemo(() => {
    const queue = representatives.filter((representative) => {
      const hasMissingField = missingFields(representative).length > 0;
      if (verificationFilter === "all") return hasMissingField;
      if (verificationFilter === "phone") return isMissing(representative.phone);
      if (verificationFilter === "email") return isMissing(representative.email);
      if (verificationFilter === "website") return isMissing(representative.official_website);
      return !representative.last_verified_at;
    });

    return queue.sort((first, second) => {
      const firstMissing = missingFields(first).length > 0 ? 0 : 1;
      const secondMissing = missingFields(second).length > 0 ? 0 : 1;
      if (firstMissing !== secondMissing) return firstMissing - secondMissing;
      if (!first.last_verified_at && second.last_verified_at) return -1;
      if (first.last_verified_at && !second.last_verified_at) return 1;
      if (first.last_verified_at && second.last_verified_at) {
        const dateOrder = new Date(first.last_verified_at).getTime() - new Date(second.last_verified_at).getTime();
        if (dateOrder !== 0) return dateOrder;
      }
      return first.name.localeCompare(second.name);
    });
  }, [representatives, verificationFilter]);

  async function openRepresentative(representative: Representative) {
    setError("");
    setMessage("");
    const { data, error: detailsError } = await supabase.rpc("get_representative_details", {
      representative_uuid: representative.id,
    });
    const details = Array.isArray(data) ? data[0] : data;
    if (detailsError || !details) {
      setError("We couldn't load this representative's details.");
      return;
    }
    setSelected({ ...representative, ...details } as ProfileDetails);
  }

  async function saveRepresentative(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError("");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const updates = {
      phone: String(formData.get("phone") || "").trim() || null,
      email: String(formData.get("email") || "").trim() || null,
      photo_url: String(formData.get("photo_url") || "").trim() || null,
      official_website: String(formData.get("official_website") || "").trim() || null,
      last_verified_at: new Date().toISOString(),
    };

    const { data, error: updateError } = await supabase
      .from("representatives")
      .update(updates)
      .eq("id", selected.id)
      .select("id, name, representative_type, party, phone, email, photo_url, official_website, last_verified_at, source_id, contact_source_id")
      .single();

    if (updateError || !data) {
      setError("We couldn't save those changes. Please check your access and try again.");
    } else {
      const updated = data as Representative;
      setRepresentatives((current) => current.map((item) => item.id === updated.id ? updated : item));
      setSelected((current) => current ? { ...current, ...updated } : current);
      setMessage("Representative details saved.");
    }
    setSaving(false);
  }

  async function markAsVerified() {
    if (!selected || saving || verifying) return;
    setVerifying(true);
    setError("");
    setMessage("");
    const verifiedAt = new Date().toISOString();
    const { data, error: updateError } = await supabase
      .from("representatives")
      .update({ last_verified_at: verifiedAt })
      .eq("id", selected.id)
      .select("id, last_verified_at")
      .single();

    if (updateError || !data) {
      setError("We couldn't mark this representative as verified. Please try again.");
    } else {
      setRepresentatives((current) => current.map((item) => item.id === selected.id ? { ...item, last_verified_at: data.last_verified_at } : item));
      setSelected((current) => current ? { ...current, last_verified_at: data.last_verified_at } : current);
      setMessage("Representative marked as verified.");
    }
    setVerifying(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (loading) return <main className="admin-shell"><div className="admin-status">Checking admin access...</div></main>;
  if (accessDenied) return <main className="admin-shell"><div className="admin-status admin-denied"><div className="admin-kicker">ACCESS DENIED</div><h1>Admin access required</h1><p>Your account is signed in but is not listed as an administrator.</p><button className="admin-secondary-button" onClick={logout}>Sign out</button></div></main>;

  return (
    <main className="admin-shell">
      <div className="admin-page">
        <header className="admin-header">
          <div><div className="admin-kicker">MERA PRATINIDHI</div><h1>Admin dashboard</h1></div>
          <div className="admin-user"><span>{email || "Signed-in admin"}</span><button className="admin-secondary-button" onClick={logout}>Log out</button></div>
        </header>
        {error && <div className="admin-error" role="alert">{error}</div>}
        {message && <div className="admin-success" role="status">{message}</div>}

        <section className="admin-stats" aria-label="Representative statistics">
          <Stat label="Total representatives" value={stats.total} />
          <Stat label="Councillors" value={stats.councillors} />
          <Stat label="MLAs" value={stats.mlas} />
          <Stat label="MPs" value={stats.mps} />
          <Stat label="Missing phone" value={stats.missingPhone} />
          <Stat label="Missing email" value={stats.missingEmail} />
          <Stat label="Missing website" value={stats.missingWebsite} />
          <Stat label="Never verified" value={stats.neverVerified} />
        </section>

        <section className="admin-section">
          <div className="admin-section-heading"><div><div className="admin-kicker">DATA HEALTH</div><h2>Verification overview</h2></div></div>
          <div className="health-grid"><Health label="Councillors with phone" value={stats.councillors - representatives.filter((item) => item.representative_type === "Councillor" && isMissing(item.phone)).length} /><Health label="Councillors without phone" value={representatives.filter((item) => item.representative_type === "Councillor" && isMissing(item.phone)).length} /><Health label="Representatives without email" value={stats.missingEmail} /><Health label="Without official website" value={stats.missingWebsite} /></div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading"><div><div className="admin-kicker">FOLLOW UP</div><h2>Needs attention</h2></div><span className="admin-count">{verificationQueue.length} records</span></div>
          <div className="verification-filters" aria-label="Verification queue filters">
            {(["all", "phone", "email", "website", "never"] as VerificationFilter[]).map((filter) => <button key={filter} className={verificationFilter === filter ? "is-active" : ""} onClick={() => setVerificationFilter(filter)}>{verificationFilterLabel(filter)}</button>)}
          </div>
          {verificationQueue.length ? <div className="attention-list">{verificationQueue.map((representative) => <button className="attention-row" key={representative.id} onClick={() => openRepresentative(representative)}><span><strong>{representative.name}</strong><small>{representative.representative_type} · {representative.party || "Party not available"}</small></span><span className="attention-fields">{missingFields(representative).join(" · ") || "Never verified"}</span><small>{formatDate(representative.last_verified_at)}</small></button>)}</div> : <div className="admin-empty">No representatives match this verification filter.</div>}
        </section>

        <section className="admin-section">
          <div className="admin-section-heading"><div><div className="admin-kicker">REPRESENTATIVES</div><h2>Records</h2></div><span className="admin-count">{filteredRepresentatives.length} shown</span></div>
          <div className="admin-filters">
            <label className="admin-search"><span className="sr-only">Search representatives</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, party or email" /></label>
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as Filter)} aria-label="Filter by representative type"><option value="all">All types</option><option value="Councillor">Councillors</option><option value="MLA">MLAs</option><option value="MP">MPs</option></select>
            <select value={missingFilter} onChange={(event) => setMissingFilter(event.target.value as MissingFilter)} aria-label="Filter missing contact information"><option value="none">All contact status</option><option value="phone">Missing phone</option><option value="email">Missing email</option></select>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table"><thead><tr><th>Name</th><th>Type</th><th>Party</th><th>Phone</th><th>Email</th><th>Last verified</th></tr></thead><tbody>
              {filteredRepresentatives.map((representative) => <tr key={representative.id} onClick={() => openRepresentative(representative)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") openRepresentative(representative); }}><td><button className="admin-row-link" onClick={() => openRepresentative(representative)}>{representative.name}</button></td><td>{representative.representative_type}</td><td>{displayValue(representative.party)}</td><td>{displayValue(representative.phone)}</td><td>{displayValue(representative.email)}</td><td>{formatDate(representative.last_verified_at)}</td></tr>)}
            </tbody></table>
            {!filteredRepresentatives.length && <div className="admin-empty">No representatives match these filters.</div>}
          </div>
        </section>

        {selected && <EditPanel representative={selected} sources={sources} saving={saving} verifying={verifying} onSave={saveRepresentative} onVerify={markAsVerified} onClose={() => setSelected(null)} />}
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) { return <div className="admin-stat"><span>{label}</span><strong>{value}</strong></div>; }
function Health({ label, value }: { label: string; value: number }) { return <div><span>{label}</span><strong>{value}</strong></div>; }

function EditPanel({ representative, sources, saving, verifying, onSave, onVerify, onClose }: { representative: ProfileDetails; sources: SourceMap; saving: boolean; verifying: boolean; onSave: (event: FormEvent<HTMLFormElement>) => void; onVerify: () => void; onClose: () => void; }) {
  return <div className="admin-edit-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-title"><div className="admin-edit-panel"><div className="admin-edit-header"><div><div className="admin-kicker">EDIT RECORD</div><h2 id="edit-title">{representative.name}</h2></div><button className="admin-close" onClick={onClose} aria-label="Close edit view">×</button></div><form className="admin-edit-form" onSubmit={onSave}>
    <AdminGroup label="IDENTITY"><div className="admin-readonly-grid"><ReadOnly label="ID" value={representative.id} /><ReadOnly label="Name" value={representative.name} /><ReadOnly label="Type" value={representative.representative_type} /><ReadOnly label="Party" value={representative.party} /></div></AdminGroup>
    <AdminGroup label="CONTACT"><div className="admin-edit-grid"><AdminInput label="Phone" name="phone" defaultValue={representative.phone} type="tel" /><AdminInput label="Email" name="email" defaultValue={representative.email} type="email" /></div></AdminGroup>
    <AdminGroup label="PUBLIC PROFILE"><div className="admin-edit-grid"><AdminInput label="Photo URL" name="photo_url" defaultValue={representative.photo_url} type="url" /><AdminInput label="Official website" name="official_website" defaultValue={representative.official_website} type="url" /></div></AdminGroup>
    <AdminGroup label="DATA PROVENANCE"><div className="admin-readonly-grid"><SourceInfo label="Identity source" sourceId={representative.source_id} sources={sources} /><SourceInfo label="Contact source" sourceId={representative.contact_source_id} sources={sources} /><ReadOnly label="Last verified" value={formatDateTime(representative.last_verified_at)} /></div></AdminGroup>
    <div className="admin-context"><div className="admin-kicker">CONSTITUENCY CONTEXT</div><p>{formatContext(representative)}</p></div>
    <div className="admin-edit-actions"><button type="button" className="admin-secondary-button" onClick={onClose}>Cancel</button><button type="button" className="admin-verify-button" onClick={onVerify} disabled={saving || verifying}>{verifying ? "Verifying..." : "Mark as verified"}</button><button type="submit" className="admin-primary-button" disabled={saving || verifying}>{saving ? "Saving..." : "Save changes"}</button></div>
  </form></div></div>;
}

function ReadOnly({ label, value }: { label: string; value: string | null | undefined }) { return <div><span>{label}</span><strong>{displayValue(value)}</strong></div>; }
function AdminInput({ label, name, defaultValue, type }: { label: string; name: string; defaultValue: string | null; type: string }) { return <div className="admin-field"><label htmlFor={`edit-${name}`}>{label}</label><input id={`edit-${name}`} name={name} type={type} defaultValue={defaultValue || ""} /></div>; }
function AdminGroup({ label, children }: { label: string; children: React.ReactNode }) { return <section className="admin-edit-group"><div className="admin-kicker">{label}</div>{children}</section>; }
function SourceInfo({ label, sourceId, sources }: { label: string; sourceId: string | null; sources: SourceMap }) { const source = sourceId ? sources[sourceId] : null; return <div className="source-info"><span>{label}</span>{source ? <><strong>{displayValue(source.name, "Unnamed source")}</strong>{!isMissing(source.source_type) && <small>{source.source_type}</small>}{!isMissing(source.url) && <a href={source.url!} target="_blank" rel="noopener noreferrer">Open source ↗</a>}{!isMissing(source.notes) && <small>{source.notes}</small>}</> : <strong>Not specified</strong>}</div>; }
function isMissing(value: string | null) { const normalized = value?.trim().toLowerCase(); return !normalized || normalized === "null"; }
function displayValue(value: string | null | undefined, fallback = "Not available") { return isMissing(value ?? null) ? fallback : value!.trim(); }
function missingFields(representative: Representative) { return [isMissing(representative.phone) && "Phone", isMissing(representative.email) && "Email", isMissing(representative.official_website) && "Website"].filter(Boolean) as string[]; }
function verificationFilterLabel(filter: VerificationFilter) { return { all: "All", phone: "Missing phone", email: "Missing email", website: "Missing website", never: "Never verified" }[filter]; }
function formatDate(value: string | null) { return value ? new Date(value).toLocaleDateString("en-IN") : "Not verified"; }
function formatDateTime(value: string | null) { return value ? new Date(value).toLocaleString("en-IN") : "Not verified"; }
function formatContext(representative: ProfileDetails) {
  const context = [
    representative.ward_name && `Ward ${representative.ward_number ?? ""} · ${representative.ward_name}`,
    representative.assembly_name && `AC ${representative.assembly_number ?? ""} · ${representative.assembly_name}`,
    representative.parliamentary_name && `PC ${representative.parliamentary_number ?? ""} · ${representative.parliamentary_name}`,
  ].filter(Boolean);
  return context.length ? context.join(" / ") : "Constituency context not available";
}
