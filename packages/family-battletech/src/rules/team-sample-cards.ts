// The Salvage Rights Archive Team's samples as converted Alpha Strike cards for the Aces sample roster.
// Generated from rules/team-samples.ts and kept in step by rules/team-samples.test.ts; edit the Classic sample, not this file.
import type { AsCard } from "./as-unit";

export interface TeamSampleCardEntry {
  id: string;
  unitId: string;
  mode: string;
  name: string;
  chassis: string;
  model: string;
  year: number;
  card: AsCard;
}

export const TEAM_SAMPLE_CARDS: readonly TeamSampleCardEntry[] = [
  {
    "id": "team-gabion-gbn-2s",
    "unitId": "gabion-gbn-2s",
    "mode": "",
    "name": "Gabion GBN-2S",
    "chassis": "Gabion",
    "model": "GBN-2S",
    "year": 3151,
    "card": {
      "type": "CV",
      "size": 4,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": "t"
        }
      ],
      "role": "Brawler",
      "pv": 38,
      "damage": {
        "s": {
          "value": 0,
          "minimal": true
        },
        "m": null,
        "l": null
      },
      "ov": 0,
      "armor": 10,
      "structure": 4,
      "specials": [
        {
          "code": "ARTS",
          "values": [
            "1"
          ],
          "raw": "ARTS-1"
        },
        {
          "code": "CASE",
          "values": [],
          "raw": "CASE"
        },
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "PNT",
          "values": [
            "1"
          ],
          "raw": "PNT1"
        },
        {
          "code": "REAR",
          "values": [
            "0*",
            "-",
            "-"
          ],
          "raw": "REAR0*/-/-"
        }
      ]
    }
  },
  {
    "id": "team-ravelin-rvl-1-vtol",
    "unitId": "ravelin-rvl-1",
    "mode": "VTOL mode",
    "name": "Ravelin RVL-1",
    "chassis": "Ravelin",
    "model": "RVL-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 1,
      "tmm": 3,
      "move": [
        {
          "inches": 16,
          "mode": "v"
        }
      ],
      "role": "Scout",
      "pv": 25,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": null
      },
      "ov": 0,
      "armor": 3,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "PNT",
          "values": [
            "1"
          ],
          "raw": "PNT1"
        }
      ]
    }
  },
  {
    "id": "team-ravelin-rvl-1-mech",
    "unitId": "ravelin-rvl-1",
    "mode": "'Mech mode",
    "name": "Ravelin RVL-1",
    "chassis": "Ravelin",
    "model": "RVL-1",
    "year": 3152,
    "card": {
      "type": "BM",
      "size": 1,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": ""
        }
      ],
      "role": "Brawler",
      "pv": 18,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": null
      },
      "ov": 0,
      "armor": 3,
      "structure": 3,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        }
      ]
    }
  },
  {
    "id": "team-redoubt-rdt-1-shuttle",
    "unitId": "redoubt-rdt-1",
    "mode": "Shuttle mode",
    "name": "Redoubt RDT-1",
    "chassis": "Redoubt",
    "model": "RDT-1",
    "year": 3152,
    "card": {
      "type": "SC",
      "size": 1,
      "tmm": null,
      "move": [
        {
          "inches": 3,
          "mode": "a"
        }
      ],
      "role": "Transport",
      "pv": 41,
      "damage": {
        "s": {
          "value": 1
        },
        "m": {
          "value": 1
        },
        "l": null,
        "e": null
      },
      "ov": 0,
      "armor": 8,
      "structure": 23,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "SPC",
          "values": [],
          "raw": "SPC"
        },
        {
          "code": "VSTOL",
          "values": [],
          "raw": "VSTOL"
        },
        {
          "code": "LG",
          "values": [],
          "raw": "LG"
        },
        {
          "code": "IT",
          "values": [
            "5"
          ],
          "raw": "IT5"
        },
        {
          "code": "ARTS",
          "values": [
            "1"
          ],
          "raw": "ARTS-1"
        }
      ],
      "thrust": 3,
      "threshold": 1,
      "arcs": [
        {
          "name": "Nose",
          "classes": {
            "std": {
              "s": {
                "value": 1
              },
              "m": {
                "value": 1
              },
              "l": null,
              "e": null
            }
          }
        },
        {
          "name": "Left Wing",
          "classes": {}
        },
        {
          "name": "Right Wing",
          "classes": {}
        },
        {
          "name": "Aft",
          "classes": {}
        }
      ]
    }
  },
  {
    "id": "team-redoubt-rdt-1-mech",
    "unitId": "redoubt-rdt-1",
    "mode": "'Mech mode",
    "name": "Redoubt RDT-1",
    "chassis": "Redoubt",
    "model": "RDT-1",
    "year": 3152,
    "card": {
      "type": "BM",
      "size": 4,
      "tmm": 0,
      "move": [
        {
          "inches": 4,
          "mode": ""
        }
      ],
      "role": "Juggernaut",
      "pv": 45,
      "damage": {
        "s": {
          "value": 1
        },
        "m": {
          "value": 1
        },
        "l": null
      },
      "ov": 0,
      "armor": 8,
      "structure": 11,
      "specials": [
        {
          "code": "ARTS",
          "values": [
            "1"
          ],
          "raw": "ARTS-1"
        },
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "IT",
          "values": [
            "5"
          ],
          "raw": "IT5"
        },
        {
          "code": "LCT",
          "values": [
            "4"
          ],
          "raw": "LCT4"
        },
        {
          "code": "LG",
          "values": [],
          "raw": "LG"
        }
      ]
    }
  },
  {
    "id": "team-palisade-pls-1-hover",
    "unitId": "palisade-pls-1",
    "mode": "Hover mode",
    "name": "Palisade PLS-1",
    "chassis": "Palisade",
    "model": "PLS-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 2,
      "tmm": 3,
      "move": [
        {
          "inches": 16,
          "mode": "h"
        }
      ],
      "role": "Skirmisher",
      "pv": 39,
      "damage": {
        "s": {
          "value": 3
        },
        "m": {
          "value": 3
        },
        "l": null
      },
      "ov": 0,
      "armor": 6,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        }
      ]
    }
  },
  {
    "id": "team-palisade-pls-1-wige",
    "unitId": "palisade-pls-1",
    "mode": "WiGE mode",
    "name": "Palisade PLS-1",
    "chassis": "Palisade",
    "model": "PLS-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 2,
      "tmm": 2,
      "move": [
        {
          "inches": 12,
          "mode": "g"
        }
      ],
      "role": "Skirmisher",
      "pv": 33,
      "damage": {
        "s": {
          "value": 3
        },
        "m": {
          "value": 3
        },
        "l": null
      },
      "ov": 0,
      "armor": 6,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        }
      ]
    }
  },
  {
    "id": "team-bartizan-btz-1-vtol",
    "unitId": "bartizan-btz-1",
    "mode": "VTOL mode",
    "name": "Bartizan BTZ-1",
    "chassis": "Bartizan",
    "model": "BTZ-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 1,
      "tmm": 3,
      "move": [
        {
          "inches": 16,
          "mode": "v"
        }
      ],
      "role": "Skirmisher",
      "pv": 32,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": null
      },
      "ov": 0,
      "armor": 4,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "PRB",
          "values": [],
          "raw": "PRB"
        },
        {
          "code": "RCN",
          "values": [],
          "raw": "RCN"
        },
        {
          "code": "TAG",
          "values": [],
          "raw": "TAG"
        }
      ]
    }
  },
  {
    "id": "team-bartizan-btz-1-wige",
    "unitId": "bartizan-btz-1",
    "mode": "WiGE mode",
    "name": "Bartizan BTZ-1",
    "chassis": "Bartizan",
    "model": "BTZ-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 1,
      "tmm": 2,
      "move": [
        {
          "inches": 12,
          "mode": "g"
        }
      ],
      "role": "Skirmisher",
      "pv": 27,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": null
      },
      "ov": 0,
      "armor": 4,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "PRB",
          "values": [],
          "raw": "PRB"
        },
        {
          "code": "RCN",
          "values": [],
          "raw": "RCN"
        },
        {
          "code": "TAG",
          "values": [],
          "raw": "TAG"
        }
      ]
    }
  },
  {
    "id": "team-glacis-glc-1-vtol",
    "unitId": "glacis-glc-1",
    "mode": "VTOL mode",
    "name": "Glacis GLC-1",
    "chassis": "Glacis",
    "model": "GLC-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 3,
      "tmm": 3,
      "move": [
        {
          "inches": 18,
          "mode": "v"
        }
      ],
      "role": "Skirmisher",
      "pv": 39,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": {
          "value": 1
        }
      },
      "ov": 0,
      "armor": 6,
      "structure": 3,
      "specials": [
        {
          "code": "CASE",
          "values": [],
          "raw": "CASE"
        },
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "IF",
          "values": [
            "1"
          ],
          "raw": "IF1"
        },
        {
          "code": "TAG",
          "values": [],
          "raw": "TAG"
        }
      ]
    }
  },
  {
    "id": "team-glacis-glc-1-mech",
    "unitId": "glacis-glc-1",
    "mode": "'Mech mode",
    "name": "Glacis GLC-1",
    "chassis": "Glacis",
    "model": "GLC-1",
    "year": 3152,
    "card": {
      "type": "BM",
      "size": 3,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": ""
        }
      ],
      "role": "Brawler",
      "pv": 29,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": {
          "value": 1
        }
      },
      "ov": 0,
      "armor": 6,
      "structure": 3,
      "specials": [
        {
          "code": "CASE",
          "values": [],
          "raw": "CASE"
        },
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "IF",
          "values": [
            "1"
          ],
          "raw": "IF1"
        },
        {
          "code": "MEL",
          "values": [],
          "raw": "MEL"
        },
        {
          "code": "SHLD",
          "values": [],
          "raw": "SHLD"
        },
        {
          "code": "TAG",
          "values": [],
          "raw": "TAG"
        }
      ]
    }
  },
  {
    "id": "team-barbican-brb-1",
    "unitId": "barbican-brb-1",
    "mode": "",
    "name": "Barbican BRB-1",
    "chassis": "Barbican",
    "model": "BRB-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 3,
      "tmm": 2,
      "move": [
        {
          "inches": 12,
          "mode": "v"
        }
      ],
      "role": "Skirmisher",
      "pv": 24,
      "damage": {
        "s": {
          "value": 1
        },
        "m": {
          "value": 1
        },
        "l": null
      },
      "ov": 0,
      "armor": 5,
      "structure": 3,
      "specials": [
        {
          "code": "CT",
          "values": [
            "15"
          ],
          "raw": "CT15"
        },
        {
          "code": "IT",
          "values": [
            "4"
          ],
          "raw": "IT4"
        },
        {
          "code": "PNT",
          "values": [
            "1"
          ],
          "raw": "PNT1"
        },
        {
          "code": "REAR",
          "values": [
            "0*",
            "-",
            "-"
          ],
          "raw": "REAR0*/-/-"
        },
        {
          "code": "TNDM",
          "values": [],
          "raw": "TNDM"
        }
      ]
    }
  },
  {
    "id": "team-buttress-bts-1-mech",
    "unitId": "buttress-bts-1",
    "mode": "'Mech mode",
    "name": "Buttress BTS-1",
    "chassis": "Buttress",
    "model": "BTS-1",
    "year": 3152,
    "card": {
      "type": "BM",
      "size": 4,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": ""
        }
      ],
      "role": "Brawler",
      "pv": 27,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 1
        },
        "l": null
      },
      "ov": 0,
      "armor": 7,
      "structure": 4,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "CT",
          "values": [
            "19"
          ],
          "raw": "CT19"
        }
      ]
    }
  },
  {
    "id": "team-buttress-bts-1-vehicle",
    "unitId": "buttress-bts-1",
    "mode": "Vehicle mode",
    "name": "Buttress BTS-1",
    "chassis": "Buttress",
    "model": "BTS-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 4,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": "t"
        }
      ],
      "role": "Brawler",
      "pv": 24,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 1
        },
        "l": null
      },
      "ov": 0,
      "armor": 7,
      "structure": 4,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "CT",
          "values": [
            "19"
          ],
          "raw": "CT19"
        },
        {
          "code": "PNT",
          "values": [
            "1"
          ],
          "raw": "PNT1"
        }
      ]
    }
  },
  {
    "id": "team-moat-dvb-1-hydrofoil",
    "unitId": "moat-dvb-1",
    "mode": "Hydrofoil mode",
    "name": "Moat DVB-1",
    "chassis": "Moat",
    "model": "DVB-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 1,
      "tmm": 3,
      "move": [
        {
          "inches": 16,
          "mode": "n"
        }
      ],
      "role": "Skirmisher",
      "pv": 29,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": {
          "value": 0,
          "minimal": true
        }
      },
      "ov": 0,
      "armor": 4,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "IF",
          "values": [
            "0*"
          ],
          "raw": "IF0*"
        },
        {
          "code": "TUR",
          "values": [
            "1",
            "1",
            "0"
          ],
          "raw": "TUR(1/1/0)",
          "inner": []
        }
      ]
    }
  },
  {
    "id": "team-moat-dvb-1-submarine",
    "unitId": "moat-dvb-1",
    "mode": "Submarine mode",
    "name": "Moat DVB-1",
    "chassis": "Moat",
    "model": "DVB-1",
    "year": 3152,
    "card": {
      "type": "CV",
      "size": 1,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": "s"
        }
      ],
      "role": "Brawler",
      "pv": 18,
      "damage": {
        "s": {
          "value": 2
        },
        "m": {
          "value": 2
        },
        "l": {
          "value": 0,
          "minimal": true
        }
      },
      "ov": 0,
      "armor": 4,
      "structure": 2,
      "specials": [
        {
          "code": "CONV",
          "values": [],
          "raw": "CONV"
        },
        {
          "code": "IF",
          "values": [
            "0*"
          ],
          "raw": "IF0*"
        },
        {
          "code": "TUR",
          "values": [
            "1",
            "1",
            "0"
          ],
          "raw": "TUR(1/1/0)",
          "inner": []
        }
      ]
    }
  },
  {
    "id": "team-duke-duk-1sr",
    "unitId": "duke-duk-1sr",
    "mode": "",
    "name": "Duke DUK-1SR",
    "chassis": "Duke",
    "model": "DUK-1SR",
    "year": 3067,
    "card": {
      "type": "CV",
      "size": 2,
      "tmm": 2,
      "move": [
        {
          "inches": 10,
          "mode": "t"
        }
      ],
      "role": "Striker",
      "pv": 30,
      "damage": {
        "s": {
          "value": 4
        },
        "m": {
          "value": 3
        },
        "l": {
          "value": 1
        }
      },
      "ov": 0,
      "armor": 5,
      "structure": 3,
      "specials": [
        {
          "code": "CASE",
          "values": [],
          "raw": "CASE"
        },
        {
          "code": "PNT",
          "values": [
            "1"
          ],
          "raw": "PNT1"
        },
        {
          "code": "TUR",
          "values": [
            "2",
            "2",
            "1"
          ],
          "raw": "TUR(2/2/1)",
          "inner": []
        }
      ]
    }
  },
  {
    "id": "team-mash-truck-mk-ivsr",
    "unitId": "mash-truck-mk-ivsr",
    "mode": "",
    "name": "MASH Truck Mk-IVSR",
    "chassis": "MASH Truck",
    "model": "Mk-IVSR",
    "year": 2750,
    "card": {
      "type": "CV",
      "size": 2,
      "tmm": 1,
      "move": [
        {
          "inches": 8,
          "mode": "w"
        }
      ],
      "role": null,
      "pv": 12,
      "damage": {
        "s": null,
        "m": null,
        "l": null
      },
      "ov": 0,
      "armor": 4,
      "structure": 3,
      "specials": [
        {
          "code": "CT",
          "values": [
            "12"
          ],
          "raw": "CT12"
        },
        {
          "code": "ENE",
          "values": [],
          "raw": "ENE"
        },
        {
          "code": "IT",
          "values": [
            "4"
          ],
          "raw": "IT4"
        },
        {
          "code": "MASH",
          "values": [
            "4"
          ],
          "raw": "MASH4"
        }
      ]
    }
  },
  {
    "id": "team-perigrine-falcon-pgfl-1sr",
    "unitId": "perigrine-falcon-pgfl-1sr",
    "mode": "",
    "name": "Perigrine Falcon PGFL-1SR",
    "chassis": "Perigrine Falcon",
    "model": "PGFL-1SR",
    "year": 3067,
    "card": {
      "type": "BM",
      "size": 2,
      "tmm": 2,
      "move": [
        {
          "inches": 10,
          "mode": "j"
        }
      ],
      "role": "Skirmisher",
      "pv": 37,
      "damage": {
        "s": {
          "value": 3
        },
        "m": {
          "value": 3
        },
        "l": null
      },
      "ov": 0,
      "armor": 6,
      "structure": 5,
      "specials": [
        {
          "code": "ECM",
          "values": [],
          "raw": "ECM"
        },
        {
          "code": "ENE",
          "values": [],
          "raw": "ENE"
        },
        {
          "code": "LAM",
          "values": [
            "30\"g",
            "5a"
          ],
          "inner": [],
          "raw": "LAM(30\"g/5a)"
        }
      ]
    }
  },
];
