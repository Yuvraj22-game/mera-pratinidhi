const { Client } = require("pg");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "..", ".env.local"),
});

const MPs = [
  [1, "Chandni Chowk", "Praveen Khandelwal", "BJP"],
  [2, "North-East Delhi", "Manoj Tiwari", "BJP"],
  [3, "East Delhi", "Harsh Malhotra", "BJP"],
  [4, "New Delhi", "Bansuri Swaraj", "BJP"],
  [5, "North-West Delhi", "Yogender Chandoliya", "BJP"],
  [6, "West Delhi", "Kamaljeet Sehrawat", "BJP"],
  [7, "South Delhi", "Ramvir Singh Bidhuri", "BJP"],
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from .env.local");
  }

  if (MPs.length !== 7) {
    throw new Error(`Expected 7 MPs, found ${MPs.length}`);
  }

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
        'Digital Sansad - 18th Lok Sabha Members',
        'https://sansad.in/ls/members',
        'GOVERNMENT_DATA',
        'Official Digital Sansad member records for the 18th Lok Sabha.'
      )
      ON CONFLICT DO NOTHING
      RETURNING id
      `
    );

    let sourceId;

    if (sourceResult.rows.length === 1) {
      sourceId = sourceResult.rows[0].id;
    } else {
      const existing = await client.query(
        `
        SELECT id
        FROM public.sources
        WHERE name = 'Digital Sansad - 18th Lok Sabha Members'
        LIMIT 1
        `
      );

      if (existing.rows.length !== 1) {
        throw new Error("Could not resolve MP source record.");
      }

      sourceId = existing.rows[0].id;
    }

    let imported = 0;

    for (const [constituencyNumber, constituencyName, name, party] of MPs) {
      const constituencyResult = await client.query(
        `
        SELECT id, name
        FROM public.parliamentary_constituencies
        WHERE constituency_number = $1
        LIMIT 1
        `,
        [constituencyNumber]
      );

      if (constituencyResult.rows.length !== 1) {
        throw new Error(
          `Parliamentary constituency ${constituencyNumber} (${constituencyName}) not found.`
        );
      }

      const constituencyId = constituencyResult.rows[0].id;

      let representativeResult = await client.query(
        `
        SELECT id
        FROM public.representatives
        WHERE name = $1
          AND representative_type = 'MP'
        LIMIT 1
        `,
        [name]
      );

      let representativeId;

      if (representativeResult.rows.length === 1) {
        representativeId = representativeResult.rows[0].id;

        await client.query(
          `
          UPDATE public.representatives
          SET
            party = $1,
            source_id = $2,
            last_verified_at = NOW(),
            updated_at = NOW()
          WHERE id = $3
          `,
          [party, sourceId, representativeId]
        );
      } else {
        const insertResult = await client.query(
          `
          INSERT INTO public.representatives (
            name,
            representative_type,
            party,
            source_id,
            last_verified_at
          )
          VALUES (
            $1,
            'MP',
            $2,
            $3,
            NOW()
          )
          RETURNING id
          `,
          [name, party, sourceId]
        );

        representativeId = insertResult.rows[0].id;
      }

      await client.query(
        `
        DELETE FROM public.parliamentary_representatives
        WHERE parliamentary_constituency_id = $1
        `,
        [constituencyId]
      );

      await client.query(
        `
        INSERT INTO public.parliamentary_representatives (
          parliamentary_constituency_id,
          representative_id
        )
        VALUES ($1, $2)
        `,
        [constituencyId, representativeId]
      );

      imported++;

      console.log(
        `Imported: ${constituencyNumber} - ${constituencyName} - ${name} (${party})`
      );
    }

    await client.query("COMMIT");

    console.log(`\nSuccessfully imported ${imported} MPs.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main()
  .then(() => {
    console.log("MP import completed.");
  })
  .catch((error) => {
    console.error("\nMP import failed:");
    console.error(error.message);
    process.exit(1);
  });