import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

// Delhi-focused bounding box.
// Format: left,top,right,bottom
const DELHI_VIEWBOX = "76.70,28.95,77.50,28.30";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQuery = searchParams.get("q")?.trim();

    if (!rawQuery) {
      return NextResponse.json(
        {
          error: "Search query is required.",
        },
        { status: 400 }
      );
    }

    if (rawQuery.length < 2) {
      return NextResponse.json(
        {
          error: "Search query is too short.",
        },
        { status: 400 }
      );
    }

    // Normalize repeated whitespace without changing the user's wording.
    const query = rawQuery.replace(/\s+/g, " ");

    /*
     * ------------------------------------------------------------
     * 1. Check our own MCD ward names first
     * ------------------------------------------------------------
     *
     * This handles exact official ward-name searches such as:
     * Quraish Nagar
     * Prem Nagar
     * Malviya Nagar
     *
     * It avoids depending on an external geocoder for data that
     * already exists in our database.
     */
    const { data: wardData, error: wardError } = await supabase.rpc(
      "get_ward_by_name",
      {
        search_name: query,
      }
    );

    if (wardError) {
      console.error("Ward name lookup error:", wardError);
    }

    if (wardData && wardData.length > 0) {
      const ward = wardData[0];

      const lat = Number(ward.lat);
      const lon = Number(ward.lon);

      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        return NextResponse.json({
          found: true,
          results: [
            {
              lat,
              lon,
              display_name: `${ward.name}, Delhi, India`,
              type: "mcd_ward",
              address: {
                ward: ward.name,
                ward_number: String(ward.ward_number),
                city: "Delhi",
                state: "Delhi",
                country: "India",
              },
            },
          ],
        });
      }
    }

    /*
     * ------------------------------------------------------------
     * 2. Nominatim search
     * ------------------------------------------------------------
     *
     * Used for:
     * - streets
     * - addresses
     * - landmarks
     * - PIN codes
     * - localities that are not exact MCD ward names
     */
    const url = new URL(NOMINATIM_URL);

    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");

    // Get enough candidates to handle ambiguous Delhi names.
    url.searchParams.set("limit", "10");

    // India only.
    url.searchParams.set("countrycodes", "in");

    // Delhi-focused search area.
    url.searchParams.set("viewbox", DELHI_VIEWBOX);

    // Make the Delhi box a hard geographic filter.
    url.searchParams.set("bounded", "1");

    // Structured address information.
    url.searchParams.set("addressdetails", "1");

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "MeraPratinidhi/0.1 (development)",
      },

      // Cache repeated searches for one hour.
      next: {
        revalidate: 3600,
      },
    });

    if (!response.ok) {
      console.error(
        "Nominatim request failed:",
        response.status,
        response.statusText
      );

      return NextResponse.json(
        {
          error: "Location search service is temporarily unavailable.",
        },
        { status: 502 }
      );
    }

    const results = await response.json();

    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json({
        found: false,
        results: [],
      });
    }

    /*
     * ------------------------------------------------------------
     * 3. Normalize and validate Nominatim results
     * ------------------------------------------------------------
     */
    const locations = results
      .map((result) => {
        const lat = Number(result.lat);
        const lon = Number(result.lon);
        const address = result.address || {};

        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
          return null;
        }

        const state = String(address.state || "").toLowerCase();
        const city = String(address.city || "").toLowerCase();
        const district = String(
          address.state_district || address.county || ""
        ).toLowerCase();

        const displayName = String(
          result.display_name || ""
        ).toLowerCase();

        /*
         * Because bounded=1 already limits the search geographically,
         * this is an additional safety check against an unexpected
         * result whose address metadata does not clearly identify Delhi.
         */
        const isDelhiResult =
          state.includes("delhi") ||
          city.includes("delhi") ||
          district.includes("delhi") ||
          displayName.includes("delhi");

        if (!isDelhiResult) {
          return null;
        }

        return {
          lat,
          lon,
          display_name: result.display_name || "",
          type: result.type || null,
          address,
          importance: Number(result.importance) || 0,
          placeRank: Number(result.place_rank) || 0,
        };
      })
      .filter(Boolean);

    /*
     * ------------------------------------------------------------
     * 4. Rank the remaining Delhi results
     * ------------------------------------------------------------
     *
     * Nominatim's importance is used as the main signal.
     * place_rank is a secondary tie-breaker.
     */
    locations.sort((a, b) => {
      if (b.importance !== a.importance) {
        return b.importance - a.importance;
      }

      return b.placeRank - a.placeRank;
    });

    /*
     * Remove internal ranking fields before sending the response.
     */
    const cleanLocations = locations.map(
      ({ importance, placeRank, ...location }) => location
    );

    return NextResponse.json({
      found: cleanLocations.length > 0,
      results: cleanLocations,
    });
  } catch (error) {
    console.error("Geocoding error:", error);

    return NextResponse.json(
      {
        error: "Unable to search for this location.",
      },
      { status: 500 }
    );
  }
}