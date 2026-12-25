(function (global) {
  'use strict';

  var COUNSELLING_CONFIG = {
    josaa: {
      id: 'josaa',
      name: 'JoSAA Counselling',
      shortName: 'JoSAA',
      officialName: 'Joint Seat Allocation Authority (JoSAA)',
      officialUrl: 'https://josaa.nic.in/',
      rankMethodology:
        'JoSAA uses JEE (Advanced) ranks for IITs (and IISc Bangalore) and JEE (Main) ranks for NITs, IIITs, and other GFTIs. Ranks for OPEN are Common Rank List (CRL) ranks, while reserved categories (EWS, OBC-NCL, SC, ST, and PwD) use their respective category ranks.',
      typeLabels: { IIT: 'IIT', NIT: 'NIT', '3IT': 'IIIT', CFI: 'Other GFTI' },
      quotaLabels: {
        AI: 'All India',
        HS: 'Home State',
        OS: 'Other State',
        GO: 'Goa',
        JK: 'Jammu and Kashmir',
        LA: 'Ladakh'
      },
      datasets: {
        2026: {
          year: 2026,
          url: '/josaa/2026',
          jsonUrl: '/josaa/2026.json',
          rounds: [1, 5],
          roundLabels: ['Round 1', 'Round 5'],
          lastUpdated: '2026-11-23',
          rows: 13292,
          hasPrepFlag: true
        },
        2025: {
          year: 2025,
          url: '/josaa/2025',
          jsonUrl: '/josaa/2025.json',
          rounds: [1, 6],
          roundLabels: ['Round 1', 'Round 6'],
          lastUpdated: '2026-11-23',
          rows: 12274,
          schema: 'seats'
        },
        2024: {
          year: 2024,
          url: '/josaa/2024',
          jsonUrl: '/josaa/2024.json',
          rounds: [1, 5],
          roundLabels: ['Round 1', 'Round 5'],
          lastUpdated: '2026-11-23',
          rows: 11687
        },
        2023: {
          year: 2023,
          url: '/josaa/2023',
          jsonUrl: '/josaa/2023.json',
          rounds: [1, 6],
          roundLabels: ['Round 1', 'Round 6'],
          lastUpdated: '2026-11-23',
          rows: 10842
        },
        2022: {
          year: 2022,
          url: '/josaa/2022',
          jsonUrl: '/josaa/2022.json',
          rounds: [1, 6],
          roundLabels: ['Round 1', 'Round 6'],
          lastUpdated: '2026-11-26',
          rows: 10023,
          hasPrepFlag: true
        }
      }
    },
    csab: {
      id: 'csab',
      name: 'CSAB Special Counselling',
      shortName: 'CSAB',
      officialName: 'Central Seat Allocation Board (CSAB)',
      officialUrl: 'https://csab.nic.in/',
      rankMethodology:
        'CSAB Special rounds use All India CRL (Common Rank List) ranks of JEE (Main) for all categories across NITs, IIITs, and other GFTIs. IITs do not participate in CSAB Special counselling.',
      typeLabels: { IIT: 'IIT', NIT: 'NIT', '3IT': 'IIIT', CFI: 'Other GFTI' },
      quotaLabels: {
        DC: 'DASA-CIWG',
        AD: 'DASA-Non CIWG',
        AI: 'All India',
        HS: 'Home State',
        OS: 'Other State',
        GO: 'Goa',
        JK: 'Jammu and Kashmir',
        LA: 'Ladakh'
      },
      datasets: {
        2026: {
          year: 2026,
          url: '/csab/2026',
          jsonUrl: '/csab/2026.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-11-23',
          rows: 7758
        },
        2025: {
          year: 2025,
          url: '/csab/2025',
          jsonUrl: '/csab/2025.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-11-23',
          rows: 6948
        },
        2024: {
          year: 2024,
          url: '/csab/2024',
          jsonUrl: '/csab/2024.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-11-23',
          rows: 6205
        },
        2023: {
          year: 2023,
          url: '/csab/2023',
          jsonUrl: '/csab/2023.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-12-02',
          rows: 5523
        },
        2022: {
          year: 2022,
          url: '/csab/2022',
          jsonUrl: '/csab/2022.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-12-02',
          rows: 5144
        }
      }
    },
    wbjee: {
      id: 'wbjee',
      schema: 'wbjee',
      name: 'WBJEE Counselling',
      shortName: 'WBJEE',
      officialName: 'West Bengal Joint Entrance Examinations Board (WBJEEB)',
      officialUrl: 'https://wbjeeb.nic.in/',
      rankMethodology:
        'WBJEEB conducts centralized counselling for B.E./B.Tech, B.Pharm, and B.Arch seats across West Bengal universities and colleges. WBJEE Seats use WBJEE General Merit Rank (GMR) or Pharmacy Merit Rank (PMR), while JEE(Main) Seats use JEE (Main) CRL ranks. Tuition Fee Waiver (TFW) and reserved categories apply under Home State and All India quotas.',
      datasets: {
        2026: {
          year: 2026,
          url: '/wbjee/2026',
          jsonUrl: '/wbjee/2026.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-12-09',
          rows: 1897
        },
        2025: {
          year: 2025,
          url: '/wbjee/2025',
          jsonUrl: '/wbjee/2025.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-09',
          rows: 1887
        },
        2024: {
          year: 2024,
          url: '/wbjee/2024',
          jsonUrl: '/wbjee/2024.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-09',
          rows: 1982
        },
        2023: {
          year: 2023,
          url: '/wbjee/2023',
          jsonUrl: '/wbjee/2023.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-09',
          rows: 1752
        },
        2022: {
          year: 2022,
          url: '/wbjee/2022',
          jsonUrl: '/wbjee/2022.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-12-09',
          rows: 1267
        }
      }
    },
    acpc: {
      id: 'acpc',
      schema: 'acpc',
      name: 'ACPC Counselling',
      shortName: 'ACPC',
      officialName: 'Admission Committee for Professional Courses (ACPC), Gujarat',
      officialUrl: 'https://acpc.gujarat.gov.in/',
      rankMethodology:
        'ACPC Gujarat conducts centralized counselling for B.E./B.Tech admissions across government, grant-in-aid (GIA), and self-financed (SFI) engineering institutes in Gujarat based on ACPC merit ranks (GUJCET + Board / JEE Main). Cutoff ranks are published category-wise (TFWS, OPEN, EWS, SEBC, SC, ST) for each round.',
      datasets: {
        2026: {
          year: 2026,
          url: '/acpc/2026',
          jsonUrl: '/acpc/2026.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-17',
          rows: 995
        }
      }
    },
    bitsat: {
      id: 'bitsat',
      schema: 'bitsat',
      name: 'BITSAT Cutoffs',
      shortName: 'BITSAT',
      officialName: 'Birla Institute of Technology & Science (BITS Pilani)',
      officialUrl: 'https://admissions.bits-pilani.ac.in/FD/BITSAT_cutOffs.html',
      rankMethodology:
        'BITSAT admissions are based on BITSAT scores (out of 390 marks) across Pilani, K.K. Birla Goa, and Hyderabad campuses. Higher score indicates higher merit. If there are more candidates at a particular cut-off score than seats available, BITS Pilani applies the bracketing rule using PCM (Physics, Chemistry, Mathematics) scores.',
      datasets: {
        2026: {
          year: 2026,
          academicYear: '2026-2027',
          url: '/bitsat/2026',
          jsonUrl: '/bitsat/2026.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 50
        },
        2025: {
          year: 2025,
          academicYear: '2025-2026',
          url: '/bitsat/2025',
          jsonUrl: '/bitsat/2025.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 48
        },
        2024: {
          year: 2024,
          academicYear: '2024-2025',
          url: '/bitsat/2024',
          jsonUrl: '/bitsat/2024.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 41
        },
        2023: {
          year: 2023,
          academicYear: '2023-2024',
          url: '/bitsat/2023',
          jsonUrl: '/bitsat/2023.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 38
        },
        2022: {
          year: 2022,
          academicYear: '2022-2023',
          url: '/bitsat/2022',
          jsonUrl: '/bitsat/2022.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 38
        }
      }
    },
    'ras-pre': {
      id: 'ras-pre',
      schema: 'ras',
      name: 'RAS Pre Cutoffs',
      shortName: 'RAS Pre',
      officialName: 'Rajasthan Public Service Commission (RPSC), Ajmer',
      officialUrl: 'https://rpsc.rajasthan.gov.in/',
      rankMethodology:
        'RPSC conducts the Rajasthan State and Subordinate Services Combined Competitive Preliminary Examination (RAS Pre) out of 200 marks with 1/3 negative marking. Cut-off marks are published category-wise across General & Women (GEN / GEN. WE), Widow (WD), Divorcee (DV), Ex-Serviceman (Ex. Ser.), and Horizontal Reservation categories.',
      datasets: {
        2026: {
          year: 2026,
          url: '/ras/pre/2026',
          jsonUrl: '/ras/pre/2026.json',
          maxMarks: 200,
          lastUpdated: '2026-12-21',
          rows: 54
        },
        2024: {
          year: 2024,
          url: '/ras/pre/2024',
          jsonUrl: '/ras/pre/2024.json',
          maxMarks: 200,
          lastUpdated: '2026-12-21',
          rows: 49
        },
        2023: {
          year: 2023,
          url: '/ras/pre/2023',
          jsonUrl: '/ras/pre/2023.json',
          maxMarks: 200,
          lastUpdated: '2026-12-22',
          rows: 49
        },
        2021: {
          year: 2021,
          url: '/ras/pre/2021',
          jsonUrl: '/ras/pre/2021.json',
          maxMarks: 200,
          lastUpdated: '2026-12-22',
          rows: 43
        },
        2018: {
          year: 2018,
          url: '/ras/pre/2018',
          jsonUrl: '/ras/pre/2018.json',
          maxMarks: 200,
          lastUpdated: '2026-12-22',
          rows: 28
        }
      }
    },
    'ras-mains': {
      id: 'ras-mains',
      schema: 'ras',
      name: 'RAS Mains Cutoffs',
      shortName: 'RAS Mains',
      officialName: 'Rajasthan Public Service Commission (RPSC), Ajmer',
      officialUrl: 'https://rpsc.rajasthan.gov.in/',
      rankMethodology:
        'RPSC conducts the Rajasthan State and Subordinate Services Combined Competitive (Mains) Examination out of 800 marks (4 papers of 200 marks each). Cut-off marks for Personality & Viva-Voce Test qualification are published category-wise across General & Women (GEN / GEN. WE), Widow (WD), Divorcee (DV), Ex-Serviceman (Ex. Ser.), and Horizontal Reservation categories.',
      datasets: {
        2024: {
          year: 2024,
          url: '/ras/mains/2024',
          jsonUrl: '/ras/mains/2024.json',
          maxMarks: 800,
          lastUpdated: '2026-12-22',
          rows: 53
        },
        2023: {
          year: 2023,
          url: '/ras/mains/2023',
          jsonUrl: '/ras/mains/2023.json',
          maxMarks: 800,
          lastUpdated: '2026-12-22',
          rows: 49
        },
        2021: {
          year: 2021,
          url: '/ras/mains/2021',
          jsonUrl: '/ras/mains/2021.json',
          maxMarks: 800,
          lastUpdated: '2026-12-22',
          rows: 45
        },
        2018: {
          year: 2018,
          url: '/ras/mains/2018',
          jsonUrl: '/ras/mains/2018.json',
          maxMarks: 800,
          lastUpdated: '2026-12-22',
          rows: 34
        }
      }
    },
    'upsc-cse': {
      id: 'upsc-cse',
      schema: 'upsc',
      name: 'UPSC CSE Cutoffs',
      shortName: 'UPSC CSE',
      officialName: 'Union Public Service Commission (UPSC)',
      officialUrl: 'https://upsc.gov.in/',
      rankMethodology:
        'UPSC Civil Services Examination (CSE) is conducted in three stages: Preliminary (Prelims), Mains (Written), and Final (Mains + Personality Test/Interview). Exam totals evolved over time: 2005–2010 (Prelims 450, Mains 2000, Final 2300), 2011–2012 (Prelims 400 with CSAT counted, Mains 2000, Final 2300), 2013–2014 (Prelims 400, Mains 1750, Final 2025), and 2015–2025 (Prelims 200 GS Paper I only, Mains 1750, Final 2025).',
      datasets: {
        2025: { year: 2025, url: '/upsc/cse/2025', jsonUrl: '/upsc/cse/2025.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2024: { year: 2024, url: '/upsc/cse/2024', jsonUrl: '/upsc/cse/2024.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2023: { year: 2023, url: '/upsc/cse/2023', jsonUrl: '/upsc/cse/2023.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2022: { year: 2022, url: '/upsc/cse/2022', jsonUrl: '/upsc/cse/2022.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2021: { year: 2021, url: '/upsc/cse/2021', jsonUrl: '/upsc/cse/2021.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2020: { year: 2020, url: '/upsc/cse/2020', jsonUrl: '/upsc/cse/2020.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2019: { year: 2019, url: '/upsc/cse/2019', jsonUrl: '/upsc/cse/2019.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 27 },
        2018: { year: 2018, url: '/upsc/cse/2018', jsonUrl: '/upsc/cse/2018.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 24 },
        2017: { year: 2017, url: '/upsc/cse/2017', jsonUrl: '/upsc/cse/2017.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 7 },
        2016: { year: 2016, url: '/upsc/cse/2016', jsonUrl: '/upsc/cse/2016.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 7 },
        2015: { year: 2015, url: '/upsc/cse/2015', jsonUrl: '/upsc/cse/2015.json', prelimsMax: 200, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 7 },
        2014: { year: 2014, url: '/upsc/cse/2014', jsonUrl: '/upsc/cse/2014.json', prelimsMax: 400, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 7 },
        2013: { year: 2013, url: '/upsc/cse/2013', jsonUrl: '/upsc/cse/2013.json', prelimsMax: 400, mainsMax: 1750, finalMax: 2025, lastUpdated: '2026-12-26', rows: 3 },
        2012: { year: 2012, url: '/upsc/cse/2012', jsonUrl: '/upsc/cse/2012.json', prelimsMax: 400, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2011: { year: 2011, url: '/upsc/cse/2011', jsonUrl: '/upsc/cse/2011.json', prelimsMax: 400, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2010: { year: 2010, url: '/upsc/cse/2010', jsonUrl: '/upsc/cse/2010.json', prelimsMax: 450, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2009: { year: 2009, url: '/upsc/cse/2009', jsonUrl: '/upsc/cse/2009.json', prelimsMax: 450, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2008: { year: 2008, url: '/upsc/cse/2008', jsonUrl: '/upsc/cse/2008.json', prelimsMax: 450, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2007: { year: 2007, url: '/upsc/cse/2007', jsonUrl: '/upsc/cse/2007.json', prelimsMax: 450, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2006: { year: 2006, url: '/upsc/cse/2006', jsonUrl: '/upsc/cse/2006.json', prelimsMax: 450, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 },
        2005: { year: 2005, url: '/upsc/cse/2005', jsonUrl: '/upsc/cse/2005.json', prelimsMax: 450, mainsMax: 2000, finalMax: 2300, lastUpdated: '2026-12-26', rows: 3 }
      }
    }
  };

  global.FAMRAL_CONFIG = COUNSELLING_CONFIG;
})(window);
