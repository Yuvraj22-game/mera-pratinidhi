const { Client } = require("pg");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "..", ".env.local"),
});

const MLAs = [
  [1, "Narela", "Raj Karan Khatri", "BJP"],
  [2, "Burari", "Sanjeev Jha", "AAP"],
  [3, "Timarpur", "Surya Prakash Khatri", "BJP"],
  [4, "Adarsh Nagar", "Raj Kumar Bhatia", "BJP"],
  [5, "Badli", "Aahir Deepak Chaudharyy", "BJP"],
  [6, "Rithala", "Kulwant Rana", "BJP"],
  [7, "Bawana", "Ravinder Indraj Singh", "BJP"],
  [8, "Mundka", "Gajender Drall", "BJP"],
  [9, "Kirari", "Anil Jha", "AAP"],
  [10, "Sultan Pur Majra", "Mukesh Kumar Ahlawat", "AAP"],
  [11, "Nangloi Jat", "Manoj Kumar Shokeen", "BJP"],
  [12, "Mangol Puri", "Raj Kumar Chauhan", "BJP"],
  [13, "Rohini", "Vijender Gupta", "BJP"],
  [14, "Shalimar Bagh", "Rekha Gupta", "BJP"],
  [15, "Shakur Basti", "Karnail Singh", "BJP"],
  [16, "Tri Nagar", "Tilak Ram Gupta", "BJP"],
  [17, "Wazirpur", "Poonam Sharma", "BJP"],
  [18, "Model Town", "Ashok Goel", "BJP"],
  [19, "Sadar Bazar", "Som Dutt", "AAP"],
  [20, "Chandni Chowk", "Punardeep Singh Sawhney", "AAP"],
  [21, "Matia Mahal", "Aaley Mohammed Iqbal", "AAP"],
  [22, "Ballimaran", "Imran Hussain", "AAP"],
  [23, "Karol Bagh", "Vishesh Ravi", "AAP"],
  [24, "Patel Nagar", "Pravesh Ratn", "AAP"],
  [25, "Moti Nagar", "Harish Khurana", "BJP"],
  [26, "Madipur", "Kailash Gangwal", "BJP"],
  [27, "Rajouri Garden", "Manjinder Singh Sirsa", "BJP"],
  [28, "Hari Nagar", "Shyam Sharma", "BJP"],
  [29, "Tilak Nagar", "Jarnail Singh", "AAP"],
  [30, "Janakpuri", "Ashish Sood", "BJP"],
  [31, "Vikaspuri", "Pankaj Kumar Singh", "BJP"],
  [32, "Uttam Nagar", "Pawan Sharma", "BJP"],
  [33, "Dwarka", "Parduymn Singh Rajput", "BJP"],
  [34, "Matiala", "Sandeep Sehrawat", "BJP"],
  [35, "Najafgarh", "Neelam Pahalwan", "BJP"],
  [36, "Bijwasan", "Kailash Gahlot", "BJP"],
  [37, "Palam", "Kuldeep Solanki", "BJP"],
  [38, "Delhi Cantt", "Virender Singh Kadian", "AAP"],
  [39, "Rajinder Nagar", "Umang Bajaj", "BJP"],
  [40, "New Delhi", "Parvesh Sahib Singh", "BJP"],
  [41, "Jangpura", "Tarvinder Singh Marwah", "BJP"],
  [42, "Kasturba Nagar", "Neeraj Basoya", "BJP"],
  [43, "Malviya Nagar", "Satish Upadhyay", "BJP"],
  [44, "R.K. Puram", "Anil Kumar Sharma", "BJP"],
  [45, "Mehrauli", "Gajender Singh Yadav", "BJP"],
  [46, "Chhatarpur", "Kartar Singh Tanwar", "BJP"],
  [47, "Deoli", "Prem Chauhan", "AAP"],
  [48, "Ambedkar Nagar", "Dr. Ajay Dutt", "AAP"],
  [49, "Sangam Vihar", "Chandan Kumar Choudhary", "BJP"],
  [50, "Greater Kailash", "Shikha Roy", "BJP"],
  [51, "Kalkaji", "Atishi", "AAP"],
  [52, "Tughlakabad", "Sahi Ram", "AAP"],
  [53, "Badarpur", "Ram Singh Netaji", "AAP"],
  [54, "Okhla", "Amanatullah Khan", "AAP"],
  [55, "Trilokpuri", "Ravi Kant", "BJP"],
  [56, "Kondli", "Kuldeep Kumar", "AAP"],
  [57, "Patparganj", "Ravinder Singh Negi", "BJP"],
  [58, "Laxmi Nagar", "Abhay Kumar Verma", "BJP"],
  [59, "Vishwas Nagar", "Om Prakash Sharma", "BJP"],
  [60, "Krishna Nagar", "Dr. Anil Goyal", "BJP"],
  [61, "Gandhi Nagar", "Arvinder Singh Lovely", "BJP"],
  [62, "Shahdara", "Sanjay Goyal", "BJP"],
  [63, "Seemapuri", "Veer Singh Dhingan", "AAP"],
  [64, "Rohtas Nagar", "Jitender Mahajan", "BJP"],
  [65, "Seelam Pur", "Chaudhary Zubair Ahmad", "AAP"],
  [66, "Ghonda", "Ajay Kumar Mahawar", "BJP"],
  [67, "Babarpur", "Gopal Rai", "AAP"],
  [68, "Gokalpur", "Surendra Kumar", "AAP"],
  [69, "Mustafabad", "Mohan Singh Bisht", "BJP"],
  [70, "Karawal Nagar", "Kapil Mishra", "BJP"],
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from .env.local");
  }

  if (MLAs.length !== 70) {
    throw new Error(`Expected 70 MLAs, found ${MLAs.length}`);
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

    // Official Delhi Assembly / CEO source
    const sourceResult = await client.query(
      `
      INSERT INTO public.sources (
        name,
        url,
        source_type,
        notes
      )
      VALUES (
        'Delhi Legislative Assembly - 8th Assembly MLA Records',
        'https://delhiassembly.delhi.gov.in/sites/default/files/dlas/universal/24_february_2025.pdf',
        'GOVERNMENT_DATA',
        'Official Delhi Assembly / Chief Electoral Officer notification listing elected members of all 70 Delhi Assembly constituencies.'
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
        WHERE name = 'Delhi Legislative Assembly - 8th Assembly MLA Records'
        LIMIT 1
        `
      );

      if (existing.rows.length !== 1) {
        throw new Error("Could not resolve MLA source record.");
      }

      sourceId = existing.rows[0].id;
    }

    let imported = 0;

    for (const [constituencyNumber, constituencyName, name, party] of MLAs) {
      // Find the Assembly constituency
      const assemblyResult = await client.query(
        `
        SELECT id, name
        FROM public.assembly_constituencies
        WHERE constituency_number = $1
        LIMIT 1
        `,
        [constituencyNumber]
      );

      if (assemblyResult.rows.length !== 1) {
        throw new Error(
          `Assembly constituency ${constituencyNumber} (${constituencyName}) not found.`
        );
      }

      const assemblyId = assemblyResult.rows[0].id;

      // Reuse existing MLA record if script is run again
      let representativeResult = await client.query(
        `
        SELECT id
        FROM public.representatives
        WHERE name = $1
          AND representative_type = 'MLA'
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
            'MLA',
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

      // Create Assembly → MLA relationship
      await client.query(
        `
        DELETE FROM public.assembly_representatives
        WHERE assembly_constituency_id = $1
        `,
        [assemblyId]
      );

      await client.query(
        `
        INSERT INTO public.assembly_representatives (
          assembly_constituency_id,
          representative_id
        )
        VALUES ($1, $2)
        `,
        [assemblyId, representativeId]
      );

      imported++;

      console.log(
        `Imported: ${constituencyNumber} - ${constituencyName} - ${name} (${party})`
      );
    }

    await client.query("COMMIT");

    console.log(`\nSuccessfully imported ${imported} MLAs.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main()
  .then(() => {
    console.log("MLA import completed.");
  })
  .catch((error) => {
    console.error("\nMLA import failed:");
    console.error(error.message);
    process.exit(1);
  });