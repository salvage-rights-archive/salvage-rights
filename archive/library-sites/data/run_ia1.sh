cd "$(dirname "$0")"
python ia_get.py usenet-rec.games rec.games.mecha.20140831.mbox.gz other classic custom "rec.games.mecha Usenet mbox (to 2014-08); fan posts incl. BattleTech designs and house rules; needs mining"
python ia_get.py usenet-rec.games rec.games.mecha.20140428.mbox.gz other classic custom "rec.games.mecha Usenet mbox (to 2014-04); earlier cut, probably a subset of 20140831"
python ia_get.py yahoo-groups-2017-09-04T05-38-15Z-2d73c2 gurps_battletech.ds0eoeP.warc.gz rules rpg custom "Yahoo Group gurps_battletech message grab (GURPS BattleTech conversions)"
python ia_get.py battletech-civ2-scenario Battletech.7z scenario other custom "Fan Civilization II scenario, Refusal Wars; BT setting but no BT rules"
python ia_get.py miraheze-wiki-battletechfanonwikiwiki-20260702 battletechfanonwikiwiki-20260702.xml.gz unit classic custom "Battletech Fanon Wiki full XML dump (MediaWiki, Miraheze), 2026-07-02; fan 'Mechs, factions, equipment"
ls -la ../pages/archive.org/*/
