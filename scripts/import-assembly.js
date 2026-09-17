const fs = require("fs");
const path = require("path");
const { Client } = require("pg");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env.local"),
});

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from .env.local");
  }

  // GeoJSON is in the project root
  const geojsonPath = path.join(
    __dirname,
    "..",
    "delhi_assembly_constituencies_2022.geojson"
  );

  if (!fs.existsSync(geojsonPath)) {
    throw new Error(`GeoJSON file not found: ${geojsonPath}`);
  }

  const geojson = JSON.parse(fs.readFileSync(geojsonPath, "utf8"));

  if (!Array.isArray(geojson.features)) {
    throw new Error("Invalid GeoJSON: features array not found.");
  }

  console.log(
    `Found ${geojson.features.length} Assembly Constituency features.`
  );

  if (geojson.features.length !== 70) {
    throw new Error(
      `Expected 70 Assembly Constituencies, found ${geojson.features.length}.`
    );
  }

  const codes = [];

  for (const feature of geojson.features) {
    const code = Number(feature.properties?.cons_code);
    const name = feature.properties?.cons_name;
    const state = feature.properties?.state_ut;

    if (!Number.isInteger(code) || code < 1 || code > 70) {
      throw new Error(
        `Invalid constituency code: ${feature.properties?.cons_code}`
      );
    }

    if (!name) {
      throw new Error(`Missing constituency name for code ${code}`);
    }

    if (state !== "Delhi") {
      throw new Error(
        `Unexpected state for constituency ${code}: ${state}`
      );
    }

    if (!feature.geometry) {
      throw new Error(`Missing geometry for constituency ${code}`);
    }

    codes.push(code);
  }

  const uniqueCodes = new Set(codes);

  if (uniqueCodes.size !== 70) {
    throw new Error(
      `Expected 70 unique constituency codes, found ${uniqueCodes.size}.`
    );
  }

  for (let i = 1; i <= 70; i++) {
    if (!uniqueCodes.has(i)) {
      throw new Error(`Missing constituency code: ${i}`);
    }
  }

  console.log("GeoJSON validation passed.");

  // Same connection method as import-wards.js
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
  });

  await client.connect();
  console.log("Connected to PostgreSQL.");

  try {
    await client.query("BEGIN");

    const sourceResult = await client.query(
      `
      INSERT INTO public.sources (
        name,
        url,
        source_type,
        notes
      )
      VALUES (
        'Esri India Living Atlas - Legislative Assembly Boundaries 2022',
        'https://livingatlas.esri.in/server/rest/services/Legislative_Assembly_Boundaries_2022/MapServer/0',
        'GIS_DATA',
        'Machine-readable Assembly Constituency boundary geometry for Delhi.'
      )
      ON CONFLICT DO NOTHING
      RETURNING id
      `
    );

    let sourceId;

    if (sourceResult.rows.length === 1) {
      sourceId = sourceResult.rows[0].id;
    } else {
      const existingSource = await client.query(
        `
        SELECT id
        FROM public.sources
        WHERE name = 'Esri India Living Atlas - Legislative Assembly Boundaries 2022'
        LIMIT 1
        `
      );

      if (existingSource.rows.length !== 1) {
        throw new Error("Could not resolve Assembly GIS source record.");
      }

      sourceId = existingSource.rows[0].id;
    }

    let upserted = 0;

    for (const feature of geojson.features) {
      const constituencyNumber = Number(
        feature.properties.cons_code
      );

      const name = feature.properties.cons_name;
      const geometry = JSON.stringify(feature.geometry);

      const result = await client.query(
        `
        INSERT INTO public.assembly_constituencies (
          constituency_number,
          name,
          boundary,
          source_id,
          last_verified_at
        )
        VALUES (
          $1,
          $2,
          ST_Multi(
            ST_SetSRID(
              ST_GeomFromGeoJSON($3),
              4326
            )
          )::geography,
          $4,
          CURRENT_DATE
        )
        ON CONFLICT (constituency_number)
        DO UPDATE SET
          name = EXCLUDED.name,
          boundary = EXCLUDED.boundary,
          source_id = EXCLUDED.source_id,
          last_verified_at = EXCLUDED.last_verified_at,
          updated_at = NOW()
        `,
        [
          constituencyNumber,
          name,
          geometry,
          sourceId,
        ]
      );

      if (result.rowCount !== 1) {
        throw new Error(
          `Constituency ${constituencyNumber}: expected 1 affected row, got ${result.rowCount}.`
        );
      }

      upserted++;

      console.log(
        `Imported: ${constituencyNumber} - ${name}`
      );
    }

    await client.query("COMMIT");

    console.log(
      `\nSuccessfully upserted ${upserted} Assembly Constituencies.`
    );
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main()
  .then(() => {
    console.log("Assembly constituency import completed.");
  })
  .catch((error) => {
    console.error("\nAssembly constituency import failed:");
    console.error(error.message);
    process.exit(1);
  });