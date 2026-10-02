"use client";

import { useState } from "react";
import Link from "next/link";
import RepresentativePhoto from "@/app/components/RepresentativePhoto";
import CivicIcon from "@/app/components/CivicIcon";

type RepresentativeData = {
  councillor_id: string | null;
  ward_number: number | null;
  mla_id: string;
  mp_id: string;
  ward_name: string | null;

  zone_id: string | null;
  zone_name: string | null;
  zone_office_id: string | null;
  zone_office_name: string | null;
  zone_office_website: string | null;

  assembly_number: number;
  assembly_name: string;

  parliamentary_number: number;
  parliamentary_name: string;

  councillor_name: string | null;
  councillor_party: string | null;
  councillor_photo_url?: string | null;

  mla_name: string;
  mla_party: string;
  mla_photo_url?: string | null;

  mp_name: string;
  mp_party: string;
  mp_photo_url?: string | null;
};

type RepresentativeCardProps = {
  id: string;
  level: string;
  role: string;
  name: string;
  party: string | null;
  constituency: string;
  photoUrl?: string | null;
};

type LocationSource = "gps" | "search" | null;

const TEST_LAT = 28.6445576324551;
const TEST_LON = 77.2086283809803;

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<RepresentativeData | null>(null);
  const [locationDetected, setLocationDetected] = useState(false);
  const [locationSource, setLocationSource] = useState<LocationSource>(null);
  const [searchedLocation, setSearchedLocation] = useState("");
  const [showDelhiTest, setShowDelhiTest] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  async function fetchRepresentatives(lat: number, lon: number) {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `/api/representatives?lat=${lat}&lon=${lon}`
      );

      const data = await response.json();

      if (!response.ok || !data?.found) {
        setShowDelhiTest(true);
        setLocationDetected(false);

        setError(
          data.message ||
            "We couldn't find a supported constituency for this location."
        );

        return;
      }

      if (!data.data || typeof data.data !== "object") {
        setError("We received an invalid representative response. Please try again.");
        setShowDelhiTest(false);
        setLocationDetected(false);
        return;
      }

      setShowDelhiTest(false);
      setResult(data.data);
    } catch (err) {
      console.error(err);

      setError("We could not connect to the representative service. Please try again.");
      setShowDelhiTest(false);
    } finally {
      setLoading(false);
    }
  }

  function findMyLocation() {
    setError("");
    setResult(null);
    setShowDelhiTest(false);
    setLocationSource(null);
    setSearchedLocation("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setLocationDetected(true);
        setLocationSource("gps");

        await fetchRepresentatives(
          position.coords.latitude,
          position.coords.longitude
        );
      },
      (geoError) => {
        setLoading(false);
        setLocationDetected(false);

        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError("Location permission was denied.");
            break;

          case geoError.POSITION_UNAVAILABLE:
            setError("Your location could not be determined.");
            break;

          case geoError.TIMEOUT:
            setError("Location request timed out.");
            break;

          default:
            setError("Unable to get your location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }

  function tryDelhiLocation() {
    setLocationDetected(true);
    setLocationSource("gps");
    setSearchedLocation("");
    setError("");
    fetchRepresentatives(TEST_LAT, TEST_LON);
  }

  async function searchLocation(query: string) {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setSearchError("Enter an address, locality or PIN code to search.");
      return;
    }

    setSearchLoading(true);
    setSearchError("");
    setError("");
    setResult(null);
    setShowDelhiTest(false);
    setLocationDetected(false);
    setLocationSource(null);
    setSearchedLocation("");

    try {
      const params = new URLSearchParams({ q: trimmedQuery });
      const response = await fetch(`/api/geocode?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        setSearchError(
          data.error ||
            "Location search is temporarily unavailable. Please try again."
        );
        return;
      }

      if (!data.found || !data.results?.length) {
        setSearchError(
          "We couldn't find that location. Try a more specific address, locality or PIN code."
        );
        return;
      }

      const firstResult = data.results[0];
      setLocationDetected(true);
      setLocationSource("search");
      setSearchedLocation(firstResult.display_name || trimmedQuery);
      await fetchRepresentatives(firstResult.lat, firstResult.lon);
    } catch (err) {
      console.error(err);
      setSearchError("Location search is temporarily unavailable. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  }

  function clearSearch() {
    setSearchQuery("");
    setSearchError("");
  }

  return (
    <main className="site-shell">
      <div className="page-wrap">
        <header className="site-header">
          <Link href="/" className="brand-mark">Mera Pratinidhi</Link>
          <nav className="public-nav" aria-label="Public navigation">
            <a href="#how-it-works">How it works</a>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </header>

        <section className="intro-panel" aria-labelledby="page-title">
          <div className="eyebrow">DELHI REPRESENTATIVE FINDER</div>
          <h1 id="page-title">Know Your Representatives</h1>
          <p>Mera Pratinidhi helps you find the representatives for your location, from local civic leadership to your state and Parliament.</p>
        </section>

        <section className="location-panel" aria-labelledby="location-title">
          <div className={`location-mark ${locationDetected ? "is-detected" : ""}`} aria-hidden="true"><CivicIcon name="location" size={21} /></div>
          <div className="location-copy">
            <h2 id="location-title">
              {locationDetected ? "Location detected" : "Start with your location"}
            </h2>
            <p>
              {searchedLocation
                ? searchedLocation
                : locationDetected
                  ? "We found the representatives for your area."
                : "Use your location to find the representatives who serve your area."}
            </p>
          </div>
          <span className="privacy-note">Private by design</span>
        </section>

        <button
          onClick={findMyLocation}
          disabled={loading}
          className="primary-button"
        >
          <CivicIcon name="location" size={19} />
          {loading ? "Finding your representatives..." : "Use my location"}
        </button>

        <div className="search-divider" aria-hidden="true">
          <span>OR</span>
        </div>

        <section className="search-panel" aria-labelledby="search-title">
          <div className="search-panel-heading">
            <div>
              <div className="eyebrow">SEARCH BY ADDRESS</div>
              <h2 id="search-title">Search your location</h2>
            </div>
            <span className="search-note">Find a place or PIN code</span>
          </div>
          <form
            className="search-form"
            onSubmit={(event) => {
              event.preventDefault();
              searchLocation(searchQuery);
            }}
          >
            <label className="sr-only" htmlFor="location-search">Search your address, locality or PIN code</label>
            <div className="search-input-wrap">
              <input
                id="location-search"
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  if (searchError) setSearchError("");
                }}
                placeholder="Search an address, locality, landmark or PIN code"
                autoComplete="street-address"
                disabled={searchLoading}
              />
              {searchQuery && (
                <button type="button" className="clear-search" onClick={clearSearch} aria-label="Clear location search">
                  ×
                </button>
              )}
            </div>
            <button type="submit" className="search-button" disabled={searchLoading}>
              <CivicIcon name="search" size={17} />
              {searchLoading ? "Searching..." : "Search"}
            </button>
          </form>
          <p className="search-attribution">
            Search powered by{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              OpenStreetMap contributors
            </a>{" "}/{" "}
            <a href="https://nominatim.org/" target="_blank" rel="noreferrer">
              Nominatim
            </a>
          </p>
          {searchError && <p className="search-message" role="status">{searchError}</p>}
        </section>

        {showDelhiTest && (
          <div className="unsupported-panel" role="status">
            <strong>Delhi is currently supported.</strong>
            <span>We could not match your location to a Delhi constituency.</span>
            <button onClick={tryDelhiLocation} disabled={loading} className="test-button">
              Test with a Delhi location
            </button>
          </div>
        )}

        {error && !showDelhiTest && <div className="error-message" role="alert">{error}</div>}

        {result && (
          <section className="results" aria-labelledby="results-title">
            <div className="matched-location">
              <div className="matched-location-heading">
                <div className="eyebrow">LOCATION MATCHED</div>
                <span className="detected-pill">
                  {locationSource === "search" ? "Search location" : "Current location"}
                </span>
              </div>
              <p>{searchedLocation || "Current location"}</p>
            </div>

            <div className="results-heading">
              <div>
                <div className="eyebrow">YOUR REPRESENTATIVES</div>
                <h2 id="results-title">Your Representatives</h2>
              </div>
            </div>

            {result.councillor_id && result.councillor_name && (
              <RepresentativeCard
                id={result.councillor_id}
                level="LOCAL"
                role="Councillor"
                name={result.councillor_name}
                party={result.councillor_party}
                constituency={`Ward ${result.ward_number} · ${result.ward_name}`}
                photoUrl={result.councillor_photo_url}
              />
            )}

            <RepresentativeCard
              id={result.mla_id}
              level="STATE"
              role="MLA"
              name={result.mla_name}
              party={result.mla_party}
              constituency={`AC ${result.assembly_number} · ${result.assembly_name}`}
              photoUrl={result.mla_photo_url}
            />

            <RepresentativeCard
              id={result.mp_id}
              level="NATIONAL"
              role="MP"
              name={result.mp_name}
              party={result.mp_party}
              constituency={`PC ${result.parliamentary_number} · ${result.parliamentary_name}`}
              photoUrl={result.mp_photo_url}
            />

            {(result.zone_name || result.zone_office_name) && (
              <section className="zone-context" aria-labelledby="zone-title">
                <div className="eyebrow">MCD ZONE</div>
                <h3 id="zone-title">{result.zone_name || result.zone_office_name}</h3>
                <p>Municipal Corporation of Delhi</p>
                {result.zone_office_website && (
                  <a
                    href={result.zone_office_website}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Visit zone office website <span aria-hidden="true">↗</span>
                  </a>
                )}
              </section>
            )}
          </section>
        )}
        <section className="how-it-works" id="how-it-works" aria-labelledby="how-title">
          <div className="eyebrow">HOW IT WORKS</div>
          <h2 id="how-title">One place for your civic team.</h2>
          <div className="steps-grid">
            <div><span className="step-number">01</span><strong>Share a location</strong><p>Use your location or search an address, locality, landmark or PIN code.</p></div>
            <div><span className="step-number">02</span><strong>See your civic hierarchy</strong><p>We connect your area to its ward, assembly and parliamentary constituencies.</p></div>
            <div><span className="step-number">03</span><strong>Meet your representatives</strong><p>Review the public information available for your Councillor, MLA and MP.</p></div>
          </div>
        </section>

        <footer className="site-footer">
          <span>Information for public use · Mera Pratinidhi</span>
          <span className="public-footer-links"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></span>
        </footer>
      </div>
    </main>
  );
}

function RepresentativeCard({
  id,
  level,
  role,
  name,
  party,
  constituency,
  photoUrl,
}: RepresentativeCardProps) {
  const detailsUrl = `/representative/${encodeURIComponent(id)}`;

  return (
    <article className="representative-card">
      <RepresentativePhoto name={name} photoUrl={photoUrl} className="representative-card-photo" />
      <div className="card-context">YOUR {level} REPRESENTATIVE</div>
      <div className="card-topline">
        <span className="level-label">{level}</span>
        <span className="role-label">{role}</span>
      </div>
      <h3>{name}</h3>
      <p className="constituency">{constituency}</p>
      <span className="party-chip">{party}</span>
      <Link href={detailsUrl} className="details-link">View profile <CivicIcon name="arrow" size={16} /></Link>
    </article>
  );
}
