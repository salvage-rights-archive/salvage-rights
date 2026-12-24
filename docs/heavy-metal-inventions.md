# The inventions of the Heavy Metal designers

Heavy Metal Pro ('Mechs) and Heavy Metal Vehicle let a designer add an item by hand. The design file then carries the
item's whole record. We read the records of the files that went around among players and built every item we did not
have. The rows are Fan-made; the ones far stronger than anything official are Unlimited.

- Rows: `data/heavy-metal-gear-rows.ts` (generated), made into catalog items by `data/heavy-metal-gear.ts`.
- Import: `fromLibrary` in `rules/builder-files/heavy-metal-library.ts`. A record counts as one of these only when its
  name, tons, slots, heat, damage and long range all fit, because designers used one name for different items.
- An item we do not know keeps its name, and the import's note gives its heat, damage and range.

## What a record holds

Kind, name, ammunition name, heat (text), shots or missiles, damage of each, average damage, damage (text), explosion
damage, to-hit modifier, minimum range plus 1, short, medium and long range, tons, slots, shots per ton (10,000 for
none), price, price of a ton of ammunition, rules level, year, whether it is defensive, Battle Value, and the Battle
Value of a ton of ammunition. We checked the meanings on library items whose official figures are known.

## What is ours

- **Names**, where one of ours has the name already: a figure that tells them apart is added.
- **Years** are the files', but the program fills in 3050 by itself, so the app treats them as inferred.
- **Battle Value** is the files', under both systems. The 'Mech Bazooka's file says 0, so it has an Autocannon/5's,
  scaled by range. Ammunition the file gives no value has an eighth of its weapon's.
- **Prices** are the files'. Where a file gives none, neither do we.
- **Alpha Strike** follows `solaris7-weapons-figures.md`. A weapon with -2 or better to hit counts as a pulse weapon.
- **Rules**: a few files explain their items in the design's notes, and we give those rules in our own words. For the
  rest the item says that its file does not explain it.

## Credit

The files do not say who made an item. If one is yours, tell the Salvage Rights Archive Team and it will carry your
name.
