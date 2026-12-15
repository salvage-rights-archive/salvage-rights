// Readable names for the compact MegaMek/HeavyMetal equipment spellings.
// The numeric code is always kept alongside the name in the converter document.

/** @param {string} raw */
export function prettyEquipmentName(raw) {
  if (typeof raw !== "string") return "";
  let name = raw.trim();
  if (!name) return name;
  if (/^\d+$/.test(name)) return name;
  // Some tables include leading flags in lowercase or mixed case.
  if (/^(IS|CL|C)/.test(name)) {
    if (name.startsWith("IS")) name = name.slice(2);
    else if (name.startsWith("CL")) name = `Clan ${name.slice(2)}`;
    else if (/^C(?=[A-Z])/.test(name) && !/^C3|^CASE|^Cargo/.test(name)) name = `Clan ${name.slice(1)}`;
  }
  name = name.replace(/^InnerSphere\s*/i, "").replace(/^Clan(?=[A-Z])/, "Clan ");
  let clanPrefix = "";
  if (name.startsWith("Clan ")) {
    clanPrefix = "Clan ";
    name = name.slice(5);
  }
  if (name === "AR10 Launcher" || name.startsWith("AR10 ")) return clanPrefix + name;
  const direct = new Map([
    ["ISDouble Heat Sink", "Double Heat Sink"],
    ["CLDouble Heat Sink", "Clan Double Heat Sink"],
    ["Double Heat Sink", "Double Heat Sink"],
    ["ERLargeLaser", "ER Large Laser"],
    ["ERMediumLaser", "ER Medium Laser"],
    ["ERSmallLaser", "ER Small Laser"],
    ["ERMicroLaser", "ER Micro Laser"],
    ["ERLargePulseLaser", "ER Large Pulse Laser"],
    ["ERMediumPulseLaser", "ER Medium Pulse Laser"],
    ["ERSmallPulseLaser", "ER Small Pulse Laser"],
    ["ERPPC", "ER PPC"],
    ["LargeLaser", "Large Laser"],
    ["MediumLaser", "Medium Laser"],
    ["SmallLaser", "Small Laser"],
    ["MicroLaser", "Micro Laser"],
    ["LargePulseLaser", "Large Pulse Laser"],
    ["MediumPulseLaser", "Medium Pulse Laser"],
    ["SmallPulseLaser", "Small Pulse Laser"],
    ["MicroPulseLaser", "Micro Pulse Laser"],
    ["HeavyLargeLaser", "Heavy Large Laser"],
    ["HeavyMediumLaser", "Heavy Medium Laser"],
    ["HeavySmallLaser", "Heavy Small Laser"],
    ["LargeXPulseLaser", "Large X-Pulse Laser"],
    ["MediumXPulseLaser", "Medium X-Pulse Laser"],
    ["SmallXPulseLaser", "Small X-Pulse Laser"],
    ["PPC", "PPC"],
    ["LightPPC", "Light PPC"],
    ["HeavyPPC", "Heavy PPC"],
    ["PPCCapacitor", "PPC Capacitor"],
    ["GaussRifle", "Gauss Rifle"],
    ["LightGaussRifle", "Light Gauss Rifle"],
    ["HeavyGaussRifle", "Heavy Gauss Rifle"],
    ["HeavyGauss", "Heavy Gauss Rifle"],
    ["MachineGun", "Machine Gun"],
    ["LightMG", "Light Machine Gun"],
    ["HeavyMG", "Heavy Machine Gun"],
    ["AntiMissileSystem", "Anti-Missile System"],
    ["AMS", "Anti-Missile System"],
    ["LaserAntiMissileSystem", "Laser AMS"],
    ["LaserAMS", "Laser AMS"],
    ["AntiPersonnelPod", "Anti-Personnel Pod"],
    ["PlasmaRifle", "Plasma Rifle"],
    ["PlasmaCannon", "Plasma Cannon"],
    ["Flamer", "Flamer"],
    ["VehicleFlamer", "Vehicle Flamer"],
    ["HeavyFlamer", "Heavy Flamer"],
    ["TargetingComputer", "Targeting Computer"],
    ["ActiveProbe", "Active Probe"],
    ["BeagleActiveProbe", "Beagle Active Probe"],
    ["LightActiveProbe", "Light Active Probe"],
    ["BloodhoundActiveProbe", "Bloodhound Active Probe"],
    ["ECMSuite", "ECM Suite"],
    ["GuardianECMSuite", "Guardian ECM Suite"],
    ["GuardianECM", "Guardian ECM Suite"],
    ["AngelECMSuite", "Angel ECM Suite"],
    ["NarcBeacon", "Narc Beacon"],
    ["ImprovedNarc", "Improved Narc"],
    ["TAG", "TAG"],
    ["LightTAG", "Light TAG"],
    ["C3MasterComputer", "C3 Master Computer"],
    ["C3SlaveUnit", "C3 Slave Unit"],
    ["ImprovedC3CPU", "Improved C3 Computer"],
    ["ArrowIVSystem", "Arrow IV System"],
    ["LongTomArtillery", "Long Tom Artillery"],
    ["SniperArtillery", "Sniper Artillery"],
    ["ThumperArtillery", "Thumper Artillery"],
    ["LongTomCannon", "Long Tom Cannon"],
    ["SniperCannon", "Sniper Cannon"],
    ["ThumperCannon", "Thumper Cannon"],
    ["MASC", "MASC"],
    ["CASE", "CASE"],
    ["CASEII", "CASE II"],
    ["EndoSteel", "Endo Steel"],
    ["FerroFibrous", "Ferro-Fibrous"],
    ["LightFerroFibrous", "Light Ferro-Fibrous"],
    ["HeavyFerroFibrous", "Heavy Ferro-Fibrous"],
    ["ReactiveArmor", "Reactive Armor"],
    ["LaserReflectiveArmor", "Laser-Reflective Armor"],
    ["StealthArmor", "Stealth Armor"],
    ["TripleStrengthMyomer", "Triple-Strength Myomer"],
    ["JumpJet", "Jump Jet"],
    ["Supercharger", "Supercharger"],
    ["CoolantPod", "Coolant Pod"],
    ["NullSignatureSystem", "Null Signature System"],
    ["ArmoredCowl", "Armored Cowl"],
    ["CargoBay", "Cargo Bay"],
    ["MRM", "MRM"],
  ]);
  if (direct.has(name)) return clanPrefix + direct.get(name);
  // Common prefixes in MegaMek spelling.
  name = name.replace(/^LBXAC(\d+)$/, "LB $1-X AC");
  name = name.replace(/^LBXAC(\d+)X$/, "LB $1-X AC");
  name = name.replace(/^UltraAC(\d+)$/, "Ultra AC/$1");
  name = name.replace(/^RotaryAC(\d+)$/, "Rotary AC/$1");
  name = name.replace(/^LightAC(\d+)$/, "Light AC/$1");
  name = name.replace(/^AC(\d+)$/, "AC/$1");
  name = name.replace(/^LRM(\d+)$/, "LRM $1");
  name = name.replace(/^SRM(\d+)$/, "SRM $1");
  name = name.replace(/^StreakSRM(\d+)$/, "Streak SRM $1");
  name = name.replace(/^StreakLRM(\d+)$/, "Streak LRM $1");
  name = name.replace(/^ATM(\d+)$/, "ATM $1");
  name = name.replace(/^MML(\d+)$/, "MML $1");
  name = name.replace(/^MRM(\d+)$/, "MRM $1");
  name = name.replace(/^RocketLauncher(\d+)$/, "Rocket Launcher $1");
  name = name.replace(/^LRM(\d+) \(([^)]+)\)$/, "LRM $1 ($2)");
  name = name.replace(/^SRM(\d+) \(([^)]+)\)$/, "SRM $1 ($2)");
  name = name.replace(/^LRTorpedo(\d+)$/, "LR Torpedo $1");
  name = name.replace(/^SRT(\d+)$/, "SR Torpedo $1");
  name = name.replace(/^SRTorpedo(\d+)$/, "SR Torpedo $1");
  name = name.replace(/^TorpedoLRM(\d+)$/, "LR Torpedo $1");
  name = name.replace(/^TorpedoSRM(\d+)$/, "SR Torpedo $1");
  name = name.replace(/^Thunderbolt(\d+)$/, "Thunderbolt $1");
  name = name.replace(/^Narc Pods$/, "Narc Pods");
  name = name.replace(/^iNarc Pods$/, "iNarc Pods");
  name = name.replace(/^MG$/, "Machine Gun");
  name = name.replace(/^ISMG$/, "Machine Gun");
  name = name.replace(/^CLMG$/, "Machine Gun");
  // Separate CamelCase and trailing parentheticals where the map was compact.
  name = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  name = name.replace(/([A-Za-z])(\d)/g, "$1 $2").replace(/(\d)([A-Za-z])/g, "$1 $2");
  name = name.replace(/\bC (\d)\b/g, "C$1").replace(/\s+/g, " ").trim();
  return clanPrefix + name;
}

/** @param {string} name */
export function isWeaponName(name) {
  return /laser|flamer|machine gun|\bMG\b|SRM|LRM|PPC|gauss|rifle|autocannon|cannon|AC\/|artillery|arrow|narc|plasma|tag|bomb|rocket|missile|torpedo/i.test(name);
}
