const { Client } = require("pg");
const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "..", ".env.local"),
});

/*
 * Delhi MCD Councillors
 *
 * Base data:
 *   2022 MCD General Election winners
 *
 * Updated:
 *   12 wards replaced by MCD Bye Election 2025 winners
 *
 * Sources:
 *   State Election Commission, Delhi
 */

const councillors2022 = [
  [1, "NARELA", "Sweta Khatri", "AAP"],
  [2, "BANKNER", "Dinesh Kumar", "AAP"],
  [3, "HOLAMBI KALAN", "Neha", "AAP"],
  [4, "ALIPUR", "Yogesh", "BJP"],
  [5, "BAKHTAWARPUR", "Janta Devi", "BJP"],
  [6, "BURARI", "Anil Kumar Tyagi", "BJP"],
  [7, "KADIPUR", "Munesh Devi", "AAP"],
  [8, "MUKUNDPUR", "Gulab Singh", "BJP"],
  [9, "SANT NAGAR", "Rubi", "AAP"],
  [10, "JHARODA", "Gagan Choudhary", "AAP"],
  [11, "TIMARPUR", "Promila Gupta", "AAP"],
  [12, "MALKA GANJ", "Rekha", "BJP"],
  [13, "MUKHERJEE NAGAR", "Raja Iqbal Singh", "BJP"],
  [14, "DHIRPUR", "Neha Aggarwal", "AAP"],
  [15, "ADARSH NAGAR", "Mukesh Kumar Goel", "AAP"],
  [16, "AZADPUR", "Suman Kumari", "BJP"],
  [17, "BHALSWA", "Ajeet Singh Yadav", "AAP"],
  [18, "JAHANGIR PURI", "Timsy Sharma", "AAP"],
  [19, "SARUP NAGAR", "Joginder Singh", "AAP"],
  [20, "SAMAYPUR BADLI", "Gayatri Yadav", "BJP"],
  [21, "ROHINI-A", "Pardeep Mittal", "AAP"],
  [22, "ROHINI-B", "Suman Anil Rana", "AAP"],
  [23, "RITHALA", "Narender Kumar Singh", "BJP"],
  [24, "VIJAY VIHAR", "Pushpa", "AAP"],
  [25, "BUDH VIHAR", "Amrit Jain", "AAP"],
  [26, "POOTH KALAN", "Ritu", "AAP"],
  [27, "BEGUMPUR", "Jai Bhagwan Yadav", "BJP"],
  [28, "SHAHBAAD DAIRY", "Ram Chander", "AAP"],
  [29, "POOTH KHURD", "Anju Devi", "BJP"],
  [30, "BAWANA", "Pawan Kumar", "AAP"],
  [31, "NANGAL THAKRAN", "Babita Dabas", "BJP"],
  [32, "KANJHAWALA", "Sandeep", "AAP"],
  [33, "RANI KHERA", "Manisha Jasbir Karala", "AAP"],
  [34, "NANGLOI", "Hemlata", "AAP"],
  [35, "MUNDKA", "Gajender Singh Daral", "IND"],
  [36, "NILOTHI", "Babina Shokeen", "AAP"],
  [37, "KIRARI", "Ramesh Chand", "AAP"],
  [38, "PREM NAGAR", "Neela Kumari", "BJP"],
  [39, "MUBARIKPUR", "Rajesh Kumar Gupta", "AAP"],
  [40, "NITHARI", "Mamata Gupta", "AAP"],
  [41, "AMAN VIHAR", "Ravinder Bhardwaj", "AAP"],
  [42, "MANGOL PURI", "Rajesh Kumar", "AAP"],
  [43, "SULTANPURI-A", "Bobby Kinnar", "AAP"],
  [44, "SULTANPURI-B", "Daulat", "AAP"],
  [45, "JAWALAPURI", "Santosh Devi", "AAP"],
  [46, "NANGLOI JAT", "Poonam Saini", "BJP"],
  [47, "NIHAL VIHAR", "Mandeep Singh", "INC"],
  [48, "GURU HARKISHAN NAGAR", "Monika Goyal", "BJP"],
  [49, "MANGOLPURI-A", "Dharam Rakshak", "AAP"],
  [50, "MANGOLPURI-B", "Suman", "AAP"],
  [51, "ROHINI-C", "Dharambir Sharma", "BJP"],
  [52, "ROHINI-F", "Ritu Goel", "BJP"],
  [53, "ROHINI-E", "Pravesh Wahi", "BJP"],
  [54, "ROHINI-D", "Smita", "BJP"],
  [55, "SHALIMAR BAGH-A", "Jalaj Kumar", "AAP"],
  [56, "SHALIMAR BAGH-B", "Rekha Gupta", "BJP"],
  [57, "PITAMPURA", "Amit Nagpal", "BJP"],
  [58, "SARASWATI VIHAR", "Shikha Bhardwaj", "BJP"],
  [59, "PASCHIM VIHAR", "Vineet Vohra", "BJP"],
  [60, "RANI BAGH", "Jyoti Aggarwal", "BJP"],
  [61, "KOHAT ENCLAVE", "Ravi Hans", "BJP"],
  [62, "SHAKUR PUR", "Kisha Lal", "BJP"],
  [63, "TRI NAGAR", "Meenu Goyal", "BJP"],
  [64, "KESHAV PURAM", "Yogesh Verma", "BJP"],
  [65, "ASHOK VIHAR", "Poonam Sharma", "BJP"],
  [66, "WAZIR PUR", "Chitra Vidyarthi", "AAP"],
  [67, "SANGAM PARK", "Sushil", "BJP"],
  [68, "MODEL TOWN", "Vikesh Sethi", "BJP"],
  [69, "KAMLA NAGAR", "Renu Agarwal", "BJP"],
  [70, "SHASTRI NAGAR", "Manoj Kumar Jindal", "BJP"],
  [71, "KISHAN GANJ", "Pooja Maan Singh", "AAP"],
  [72, "SADAR BAZAR", "Usha Sharma", "AAP"],
  [73, "CIVIL LINES", "Vikas Tank", "AAP"],
  [74, "CHANDNI CHOWK", "Punardeep Singh Swahney", "AAP"],
  [75, "JAMA MASJID", "Sultana Abad", "AAP"],
  [76, "CHANDANI MAHAL", "Aale Mohammed Iqbal", "AAP"],
  [77, "DELHI GATE", "Kiran Bala", "AAP"],
  [78, "BAZAR SITA RAM", "Rafia Mahir", "AAP"],
  [79, "BALLIMARAN", "Mohd Sadiq", "AAP"],
  [80, "RAM NAGAR", "Kamal Bagri", "BJP"],
  [81, "QURAISH NAGAR", "Shamim Bano", "AAP"],
  [82, "PAHAR GANJ", "Manish Chadda", "BJP"],
  [83, "KAROL BAGH", "Urmila Devi", "AAP"],
  [84, "DEV NAGAR", "Mahesh Kumar", "AAP"],
  [85, "WEST PATEL NAGAR", "Kavita Chauhan", "AAP"],
  [86, "EAST PATEL NAGAR", "Shelly Oberoi", "AAP"],
  [87, "RANJEET NAGAR", "Ankush Narang", "AAP"],
  [88, "BALJEET NAGAR", "Runakshi Sharma", "AAP"],
  [89, "KARAM PURA", "Rakesh Joshi", "AAP"],
  [90, "MOTI NAGAR", "Alka Dhingra", "AAP"],
  [91, "RAMESH NAGAR", "Puneet Rai", "AAP"],
  [92, "PUNJABI BAGH", "Suman Tyagi", "BJP"],
  [93, "MADIPUR", "Sahil Gangwal", "AAP"],
  [94, "RAGHUBIR NAGAR", "Urmila Gangwal", "BJP"],
  [95, "VISHNU GARDEN", "Meenakshi Chandela", "AAP"],
  [96, "RAJOURI GARDEN", "Shashi Talwar", "BJP"],
  [97, "CHAUKHANDI NAGAR", "Sunil Kumar Chadha", "AAP"],
  [98, "SUBHASH NAGAR", "Manju Setia", "AAP"],
  [99, "HARI NAGAR", "Rajesh Kumar Ladi", "AAP"],
  [100, "FATEH NAGAR", "Raminder Kaur", "AAP"],
  [101, "TILAK NAGAR", "Ashok Manu", "AAP"],
  [102, "KHYALA", "Shilpa Kaur", "AAP"],
  [103, "KESHOPUR", "Harish Oberoi", "BJP"],
  [104, "JANAK PURI SOUTH", "Dimple Ahuja", "AAP"],
  [105, "MAHAVEER ENCLAVE", "Praveen Rajpoot", "AAP"],
  [106, "JANAK PURI WEST", "Urmila Chawla", "BJP"],
  [107, "VIKAS PURI", "Sahib Kumar", "AAP"],
  [108, "HASTSAL", "Rakhi Yadav", "AAP"],
  [109, "VIKAS NAGAR", "Ashok Pandey", "AAP"],
  [110, "KUNWAR SINGH NAGAR", "Raj Bala", "AAP"],
  [111, "BAPROLA", "Ravinder", "AAP"],
  [112, "SAINIK ENCLAVE", "Nirmala Kumari", "AAP"],
  [113, "MOHAN GARDEN", "Surender Kaushik", "AAP"],
  [114, "NAWADA", "Nirmla Devi", "AAP"],
  [115, "UTTAM NAGAR", "Deepak Vohra", "AAP"],
  [116, "BINDA PUR", "Krishna Devi Raghav", "AAP"],
  [117, "DABRI", "Tillotma Chaudhary", "AAP"],
  [118, "SAGARPUR", "Simmi Yadav", "AAP"],
  [119, "MANGLAPURI", "Narender Kumar", "AAP"],
  [120, "DWARKA-B", "Kamaljeet Sehrawat", "BJP"],
  [121, "DWARKA-A", "Ram Niwas", "BJP"],
  [122, "MATIALA", "Anuradha Sharma", "BJP"],
  [123, "KAKROLA", "Sudesh Kumar", "AAP"],
  [124, "NANGLI SAKRAWATI", "Savita", "BJP"],
  [125, "CHHAWALA", "Shashi Yadav", "BJP"],
  [126, "ISAPUR", "Meena Devi", "IND"],
  [127, "NAJAFGARH", "Amit Kharkhari", "BJP"],
  [128, "DICHAON KALAN", "Neelam", "BJP"],
  [129, "ROSHAN PURA", "Devender", "BJP"],
  [130, "DWARKA-C", "Sunita", "AAP"],
  [131, "BIJWASAN", "Jaivir Singh Rana", "BJP"],
  [132, "KAPASHERA", "Aarti Yadav", "AAP"],
  [133, "MAHIPALPUR", "Inderjeet Sehrawat", "BJP"],
  [134, "RAJ NAGAR", "Poonam Bhardwaj", "AAP"],
  [135, "PALAM", "Seema Pandit", "BJP"],
  [136, "MADHU VIHAR", "Sushma Rathee", "BJP"],
  [137, "MAHAVIR ENCLAVE", "Ajay Kumar Rai", "AAP"],
  [138, "SADH NAGAR", "Inder Kaur", "BJP"],
  [139, "NARAINA", "Umang Bajaj", "BJP"],
  [140, "INDERPURI", "Jyoti Gautam", "AAP"],
  [141, "RAJINDER NAGAR", "Arti Chawla", "AAP"],
  [142, "DARYAGANJ", "Sarika Chaudhary", "AAP"],
  [143, "SIDHARTHA NAGAR", "Sonali", "AAP"],
  [144, "LAJPAT NAGAR", "Kunwar Pal Singh", "BJP"],
  [145, "ANDREWS GANJ", "Anita Baisoya", "AAP"],
  [146, "AMAR COLONY", "Sharad Kapoor", "BJP"],
  [147, "KOTLA MUBARAKPUR", "Kusum Lata", "BJP"],
  [148, "HAUZ KHAS", "Kamal Bhardwaj", "AAP"],
  [149, "MALVIYA NAGAR", "Neela Kumari", "AAP"],
  [150, "GREEN PARK", "Sarita Phogat", "AAP"],
  [151, "MUNIRKA", "Raja Bala Tokas", "AAP"],
  [152, "R.K. PURAM", "Dharamvir Singh", "AAP"],
  [153, "VASANT VIHAR", "Himani Jain", "AAP"],
  [154, "LADO SARAI", "Rajeev Sansanwal", "AAP"],
  [155, "MEHRAULI", "Rekha Chaudhary", "AAP"],
  [156, "VASANT KUNJ", "Jag Mohan Mehlawat", "BJP"],
  [157, "AYA NAGAR", "Sheetal", "INC"],
  [158, "BHATI", "Sunder Singh", "AAP"],
  [159, "CHHATARPUR", "Pinky Tyagi", "AAP"],
  [160, "SAID-UL-AJAIB", "Umed Singh", "AAP"],
  [161, "DEOLI", "Anita", "BJP"],
  [162, "TIGRI", "Jyoti Prakash Jarwal", "AAP"],
  [163, "SANGAM VIHAR-A", "Chandan Kumar Choudhary", "BJP"],
  [164, "DAKSHIN PURI", "Prem Chauhan", "AAP"],
  [165, "MADANGIR", "Geeta", "AAP"],
  [166, "PUSHP VIHAR", "Arun Navariya", "AAP"],
  [167, "KHANPUR", "Mamta Yadav", "BJP"],
  [168, "SANGAM VIHAR-C", "Pankaj Gupta", "AAP"],
  [169, "SANGAM VIHAR-B", "Kajal Singh", "AAP"],
  [170, "TUGHLAKABAD EXTENSION", "Bhagbir", "AAP"],
  [171, "CHITARANJAN PARK", "Ashu Thakur", "AAP"],
  [172, "CHIRAG DELHI", "Krishan Jakhar", "AAP"],
  [173, "GREATER KAILASH", "Shikha Roy", "BJP"],
  [174, "SRI NIWAS PURI", "Rajpal Singh", "BJP"],
  [175, "KALKAJI", "Yogita Singh", "BJP"],
  [176, "GOVIND PURI", "Chander Prakash", "BJP"],
  [177, "HARKESH NAGAR", "Mamta", "AAP"],
  [178, "TUGHLAKABAD", "Sugandha", "AAP"],
  [179, "PUL PEHLADPUR", "Rakesh Lohia", "AAP"],
  [180, "BADARPUR", "Manju Devi", "AAP"],
  [181, "MOLARBAND", "Hem Chand Goyal", "AAP"],
  [182, "MEETHAPUR", "Guddi Devi", "BJP"],
  [183, "HARI NAGAR EXTENSION", "Nikhil Chaprana", "AAP"],
  [184, "JAITPUR", "Hema", "AAP"],
  [185, "MADANPUR KHADAR EAST", "Praveen Kumar", "AAP"],
  [186, "MADANPUR KHADAR WEST", "Braham Singh", "BJP"],
  [187, "SARITA VIHAR", "Neetu Manish Chaudhary", "BJP"],
  [188, "ABUL FAZAL ENCLAVE", "Ariba Khan", "INC"],
  [189, "ZAKIR NAGAR", "Nazia Danish", "INC"],
  [190, "NEW ASHOK NAGAR", "Sanjiv Kumar Singh", "BJP"],
  [191, "MAYUR VIHAR PHASE-I", "Beena", "AAP"],
  [192, "TRILOKPURI", "Vijay Kumar", "AAP"],
  [193, "KONDLI", "Munesh Dedha", "BJP"],
  [194, "GHAROLI", "Priyanka Gautam", "AAP"],
  [195, "KALYANPURI", "Dhirender Kumar Bunty Gautam", "AAP"],
  [196, "MAYUR VIHAR PHASE-II", "Devendra Kumar", "AAP"],
  [197, "PATPAR GANJ", "Renu Chaudhary", "BJP"],
  [198, "VINOD NAGAR", "Ravinder Singh Negi", "BJP"],
  [199, "MANDAWALI", "Shashi Chandna", "BJP"],
  [200, "PANDAV NAGAR", "Yashpal Singh", "BJP"],
  [201, "LALITA PARK", "Shweta Singh", "AAP"],
  [202, "SHAKARPUR", "Ram Kishor Sharma", "BJP"],
  [203, "LAXMI NAGAR", "Alka Raghav", "BJP"],
  [204, "PREET VIHAR", "Ramesh Kumar Garg", "BJP"],
  [205, "I.P. EXTENSION", "Rachna", "AAP"],
  [206, "ANAND VIHAR", "Monika Pant", "BJP"],
  [207, "VISHWAS NAGAR", "Jyoti Rani", "AAP"],
  [208, "ANARKALI", "Meenakshi Sharma", "BJP"],
  [209, "JAGAT PURI", "Raju Sachdeva", "BJP"],
  [210, "GEETA COLONY", "Neema Bhagat", "BJP"],
  [211, "KRISHNA NAGAR", "Sandeep Kapoor", "BJP"],
  [212, "GANDHI NAGAR", "Priya Kamboj", "BJP"],
  [213, "SHASTRI PARK", "Sameer Ahmad", "INC"],
  [214, "AZAD NAGAR", "Neelam", "BJP"],
  [215, "SHAHDARA", "Bharat Gautam", "BJP"],
  [216, "JHILMIL", "Pankaj Luthra", "BJP"],
  [217, "DILSHAD COLONY", "Preeti", "AAP"],
  [218, "SUNDAR NAGRI", "Mohini", "AAP"],
  [219, "DILSHAD GARDEN", "B.S. Panwar", "BJP"],
  [220, "NAND NAGRI", "Ramesh Kumar Bisaiya", "AAP"],
  [221, "ASHOK NAGAR", "Reena Maheshwari", "BJP"],
  [222, "RAM NAGAR EAST", "Chander Prakash Sharma", "BJP"],
  [223, "ROHTASH NAGAR", "Shivani Panchal", "AAP"],
  [224, "WELCOME COLONY", "Ritesh Suji", "BJP"],
  [225, "SEELAMPUR", "Shakila Ahmed", "IND"],
  [226, "GAUTAM PURI", "Satya Sharma", "BJP"],
  [227, "CHAUHAN BANGER", "Shagufta Chaudhary", "INC"],
  [228, "MAUJPUR", "Anil Kumar Sharma", "BJP"],
  [229, "BRAHAMPURI", "Chhaya Gaurav Sharma", "AAP"],
  [230, "BHAJANPURA", "Rekha Rani", "AAP"],
  [231, "GHONDA", "Preeti Gupta", "BJP"],
  [232, "YAMUNA VIHAR", "Pramod Gupta", "BJP"],
  [233, "SUBHASH MOHALLA", "Manisha Singh", "BJP"],
  [234, "KABIR NAGAR", "Zarif", "INC"],
  [235, "GORAKH PARK", "Priyanka Saxena", "AAP"],
  [236, "KARDAM PURI", "Mukesh Kumar Bansal", "BJP"],
  [237, "HARSH VIHAR", "Poonam Nirmal", "AAP"],
  [238, "SABOLI", "Jaswant Singh", "AAP"],
  [239, "GOKAL PURI", "Somwati Chaudhary", "AAP"],
  [240, "JOHARIPUR", "Roshan Lal", "AAP"],
  [241, "KARAWAL NAGAR-EAST", "Shimla Devi", "BJP"],
  [242, "DAYALPUR", "Puneet Sharma", "BJP"],
  [243, "MUSTAFABAD", "Sabila Begum", "INC"],
  [244, "NEHRU VIHAR", "Arun Singh Bhati", "BJP"],
  [245, "BRIJ PURI", "Nazia Khatoon", "INC"],
  [246, "SRI RAM COLONY", "Mohd Aamil Malik", "AAP"],
  [247, "SADATPUR", "Neha Bisht", "BJP"],
  [248, "KARAWAL NAGAR-WEST", "Satyapal Singh", "BJP"],
  [249, "SONIA VIHAR", "Soni Panday", "BJP"],
  [250, "SABAPUR", "Brijesh Singh", "BJP"],
];

/*
 * 2025 MCD Bye Election replacements.
 * These replace the 2022 councillor for the same ward.
 */
const byeElection2025 = {
  35: ["MUNDKA", "Anil", "AAP"],
  56: ["SHALIMAR BAGH-B", "Anita Jain", "BJP"],
  65: ["ASHOK VIHAR", "Veena Asija", "BJP"],
  74: ["CHANDNI CHOWK", "Suman Kumar Gupta", "BJP"],
  76: ["CHANDANI MAHAL", "Mohd Imran", "AIFB"],
  120: ["DWARKA-B", "Manisha Devi", "BJP"],
  128: ["DICHAON KALAN", "Rekha Rani", "BJP"],
  139: ["NARAINA", "Rajan Arora", "AAP"],
  163: ["SANGAM VIHAR-A", "Suresh Choudhary", "INC"],
  164: ["DAKSHIN PURI", "Ram Swaroop Kanojia", "AAP"],
  173: ["GREATER KAILASH", "Anjum Mandal", "BJP"],
  198: ["VINOD NAGAR", "Sarala Chaudhari", "BJP"],
};

function buildCurrentCouncillors() {
  if (councillors2022.length !== 250) {
    throw new Error(
      `Expected 250 base councillors, found ${councillors2022.length}`
    );
  }

  const current = councillors2022.map((row) => [...row]);

  for (let i = 0; i < current.length; i++) {
    const wardNumber = current[i][0];

    if (byeElection2025[wardNumber]) {
      current[i] = [
        wardNumber,
        ...byeElection2025[wardNumber],
      ];
    }
  }

  return current;
}

async function getSourceId(client) {
  const sourceResult = await client.query(
    `
    INSERT INTO public.sources (
      name,
      url,
      source_type,
      notes
    )
    VALUES (
      'Delhi State Election Commission - MCD Councillor Records 2022 and 2025 Bye Elections',
      'https://sec.delhi.gov.in/',
      'GOVERNMENT_DATA',
      '2022 MCD general election councillor list, updated for the 12 MCD bye-election wards held in 2025.'
    )
    ON CONFLICT DO NOTHING
    RETURNING id
    `
  );

  if (sourceResult.rows.length === 1) {
    return sourceResult.rows[0].id;
  }

  const existing = await client.query(
    `
    SELECT id
    FROM public.sources
    WHERE name =
      'Delhi State Election Commission - MCD Councillor Records 2022 and 2025 Bye Elections'
    LIMIT 1
    `
  );

  if (existing.rows.length !== 1) {
    throw new Error("Could not resolve councillor source record.");
  }

  return existing.rows[0].id;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from .env.local");
  }

  const councillors = buildCurrentCouncillors();

  if (councillors.length !== 250) {
    throw new Error(
      `Expected 250 current councillors, found ${councillors.length}`
    );
  }

  const wardNumbers = new Set(
    councillors.map(([wardNumber]) => wardNumber)
  );

  if (wardNumbers.size !== 250) {
    throw new Error("Duplicate ward numbers detected.");
  }

  for (let i = 1; i <= 250; i++) {
    if (!wardNumbers.has(i)) {
      throw new Error(`Missing ward number ${i}.`);
    }
  }

  console.log(
    `Validated ${councillors.length} councillor records.`
  );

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

    const sourceId = await getSourceId(client);

    let imported = 0;

    for (const [
      wardNumber,
      wardName,
      councillorName,
      party,
    ] of councillors) {
      // Find the ward already present in your database
      const wardResult = await client.query(
        `
        SELECT id, name
        FROM public.wards
        WHERE ward_number = $1
        LIMIT 1
        `,
        [wardNumber]
      );

      if (wardResult.rows.length !== 1) {
        throw new Error(
          `Ward ${wardNumber} (${wardName}) not found in public.wards.`
        );
      }

      const wardId = wardResult.rows[0].id;

      /*
       * Find existing councillor for this ward.
       *
       * We deliberately identify the relationship through ward_id,
       * rather than relying only on the person's name.
       */
      const existingRelationship = await client.query(
        `
        SELECT
          wr.representative_id,
          r.name
        FROM public.ward_representatives wr
        JOIN public.representatives r
          ON r.id = wr.representative_id
        WHERE wr.ward_id = $1
        LIMIT 1
        `,
        [wardId]
      );

      let representativeId;

      if (existingRelationship.rows.length === 1) {
        representativeId =
          existingRelationship.rows[0].representative_id;

        await client.query(
          `
          UPDATE public.representatives
          SET
            name = $1,
            representative_type = 'Councillor',
            party = $2,
            source_id = $3,
            last_verified_at = NOW(),
            updated_at = NOW()
          WHERE id = $4
          `,
          [
            councillorName,
            party,
            sourceId,
            representativeId,
          ]
        );
      } else {
        const existingRepresentative = await client.query(
          `
          SELECT id
          FROM public.representatives
          WHERE name = $1
            AND representative_type = 'Councillor'
          LIMIT 1
          `,
          [councillorName]
        );

        if (existingRepresentative.rows.length === 1) {
          representativeId =
            existingRepresentative.rows[0].id;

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
              'Councillor',
              $2,
              $3,
              NOW()
            )
            RETURNING id
            `,
            [
              councillorName,
              party,
              sourceId,
            ]
          );

          representativeId =
            insertResult.rows[0].id;
        }

        await client.query(
          `
          DELETE FROM public.ward_representatives
          WHERE ward_id = $1
          `,
          [wardId]
        );

        await client.query(
          `
          INSERT INTO public.ward_representatives (
            ward_id,
            representative_id
          )
          VALUES ($1, $2)
          `,
          [wardId, representativeId]
        );
      }

      /*
       * Make sure exactly one ward relationship exists
       * even if an older row existed.
       */
      const relationshipCount = await client.query(
        `
        SELECT COUNT(*)::int AS count
        FROM public.ward_representatives
        WHERE ward_id = $1
        `,
        [wardId]
      );

      if (relationshipCount.rows[0].count !== 1) {
        await client.query(
          `
          DELETE FROM public.ward_representatives
          WHERE ward_id = $1
            AND representative_id <> $2
          `,
          [wardId, representativeId]
        );
      }

      imported++;

      console.log(
        `Imported: Ward ${wardNumber} - ${wardName} - ${councillorName} (${party})`
      );
    }

    await client.query("COMMIT");

    console.log(
      `\nSuccessfully imported ${imported} councillors.`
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
    console.log("\nCouncillor import completed.");
  })
  .catch((error) => {
    console.error("\nCouncillor import failed:");
    console.error(error.message);
    process.exit(1);
  });