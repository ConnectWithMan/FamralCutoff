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
          url: '/josaa/cutoff/2026',
          jsonUrl: '/josaa/cutoff/2026.json',
          rounds: [1, 5],
          roundLabels: ['Round 1', 'Round 5'],
          lastUpdated: '2026-11-23',
          rows: 13292,
          hasPrepFlag: true
        },
        2025: {
          year: 2025,
          url: '/josaa/cutoff/2025',
          jsonUrl: '/josaa/cutoff/2025.json',
          rounds: [1, 6],
          roundLabels: ['Round 1', 'Round 6'],
          lastUpdated: '2026-11-23',
          rows: 12274,
          schema: 'seats'
        },
        2024: {
          year: 2024,
          url: '/josaa/cutoff/2024',
          jsonUrl: '/josaa/cutoff/2024.json',
          rounds: [1, 5],
          roundLabels: ['Round 1', 'Round 5'],
          lastUpdated: '2026-11-23',
          rows: 11687
        },
        2023: {
          year: 2023,
          url: '/josaa/cutoff/2023',
          jsonUrl: '/josaa/cutoff/2023.json',
          rounds: [1, 6],
          roundLabels: ['Round 1', 'Round 6'],
          lastUpdated: '2026-11-23',
          rows: 10842
        },
        2022: {
          year: 2022,
          url: '/josaa/cutoff/2022',
          jsonUrl: '/josaa/cutoff/2022.json',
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
          url: '/csab/cutoff/2026',
          jsonUrl: '/csab/cutoff/2026.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-11-23',
          rows: 7758
        },
        2025: {
          year: 2025,
          url: '/csab/cutoff/2025',
          jsonUrl: '/csab/cutoff/2025.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-11-23',
          rows: 6948
        },
        2024: {
          year: 2024,
          url: '/csab/cutoff/2024',
          jsonUrl: '/csab/cutoff/2024.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-11-23',
          rows: 6205
        },
        2023: {
          year: 2023,
          url: '/csab/cutoff/2023',
          jsonUrl: '/csab/cutoff/2023.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-12-02',
          rows: 5523
        },
        2022: {
          year: 2022,
          url: '/csab/cutoff/2022',
          jsonUrl: '/csab/cutoff/2022.json',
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
          url: '/wbjee/cutoff/2026',
          jsonUrl: '/wbjee/cutoff/2026.json',
          rounds: [1, 2],
          roundLabels: ['Round 1', 'Round 2'],
          lastUpdated: '2026-12-09',
          rows: 1897
        },
        2025: {
          year: 2025,
          url: '/wbjee/cutoff/2025',
          jsonUrl: '/wbjee/cutoff/2025.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-09',
          rows: 1887
        },
        2024: {
          year: 2024,
          url: '/wbjee/cutoff/2024',
          jsonUrl: '/wbjee/cutoff/2024.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-09',
          rows: 1982
        },
        2023: {
          year: 2023,
          url: '/wbjee/cutoff/2023',
          jsonUrl: '/wbjee/cutoff/2023.json',
          rounds: [1, 2, 3],
          roundLabels: ['Round 1', 'Round 2', 'Round 3'],
          lastUpdated: '2026-12-09',
          rows: 1752
        },
        2022: {
          year: 2022,
          url: '/wbjee/cutoff/2022',
          jsonUrl: '/wbjee/cutoff/2022.json',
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
          url: '/acpc/cutoff/2026',
          jsonUrl: '/acpc/cutoff/2026.json',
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
          url: '/bitsat/cutoff/2026',
          jsonUrl: '/bitsat/cutoff/2026.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 50
        },
        2025: {
          year: 2025,
          academicYear: '2025-2026',
          url: '/bitsat/cutoff/2025',
          jsonUrl: '/bitsat/cutoff/2025.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 48
        },
        2024: {
          year: 2024,
          academicYear: '2024-2025',
          url: '/bitsat/cutoff/2024',
          jsonUrl: '/bitsat/cutoff/2024.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 41
        },
        2023: {
          year: 2023,
          academicYear: '2023-2024',
          url: '/bitsat/cutoff/2023',
          jsonUrl: '/bitsat/cutoff/2023.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 38
        },
        2022: {
          year: 2022,
          academicYear: '2022-2023',
          url: '/bitsat/cutoff/2022',
          jsonUrl: '/bitsat/cutoff/2022.json',
          maxMarks: 390,
          lastUpdated: '2026-12-20',
          rows: 38
        }
      }
    }
  };

  global.FAMRAL_CONFIG = COUNSELLING_CONFIG;
})(window);
