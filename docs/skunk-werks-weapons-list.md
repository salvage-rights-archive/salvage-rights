# The Skunk Werks weapons list

"Custom Equipment" is a spreadsheet of weapons that players loaded into Solaris Skunk Werks. We built the 65 weapons of
it that we did not have, at Fan-made. Two more were ours already, from the fan-made Technical Readout 2830: the Assault
Gauss Rifle and the Heavy Assault Autocannon/50.

- Rows: `data/ssw-gear-rows.ts` (generated), made into catalog items by `data/heavy-metal-gear.ts`. Their ids start
  with `ssw-`.
- Import: `SSW_NAMES` and `SSW_AMMUNITION` in the same file hold what a `.ssw` file calls each weapon and each load.
  `spelled` in `rules/builder-files/skunkworks.ts` looks there first.

## Whose they are

The list does not say who put it together. For each weapon it names a book, and for many the person whose idea it was.
The item gives both. Three weapons (the ATACs) come with what may be somebody's real name, so for those the item gives
the book alone.

## What is ours

- **Names**, where one of ours has the name already: a figure that tells them apart is added.
- **Ammunition of the Improved AC/2, 5, 10 and 20**: the list has them fire the plain autocannon's, so a ton has the
  TechManual's price and Battle Value. Here each has a row of its own with those figures. A design that has a plain
  autocannon of the same size too keeps the plain ammunition for both.
- **Alpha Strike** follows `solaris7-weapons-figures.md`.

Tonnage, slots, heat, damage, ranges, years, prices and Battle Values are the list's.

## Not built

The list has 125 rows of ammunition, most of them special loads. We built the standard load of each weapon. The import
says so when a design carries another one. Caseless rounds for the Light AC/10 and the Autocannon/15 need a caseless
gun, which the list does not have.
