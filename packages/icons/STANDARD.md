# Canvas Icons

Draw the object from its function. A server has a stack of bays, a disk has a spindle, and a database has a curved lid. Keep the feature that separates two neighbours when the drawing shrinks to 16 px.

## Grid

Use `viewBox="0 0 24 24"` and centre the drawing on (12, 12). The live area runs from 1.5 to 22.5 on both axes, including ink. Leave the outer 1.5 units clear. These keylines describe the **outside** of the ink.

| Shape     | Width × height | Bounds                     |
| --------- | -------------- | -------------------------- |
| Circle    | 21 × 21        | (1.5, 1.5) to (22.5, 22.5) |
| Square    | 18 × 18        | (3, 3) to (21, 21)         |
| Portrait  | 15 × 21        | (4.5, 1.5) to (19.5, 22.5) |
| Landscape | 21 × 15        | (1.5, 4.5) to (22.5, 19.5) |

Start with the closest keyline. Inset a 1.5-unit stroke by 0.75. Place long horizontal and vertical stroke centres at 0.75 plus multiples of 1.5 where possible so both edges fall on pixels at 16 px. Use quarter units for optical adjustments.

Design at 24 px. Keep strokes on the centre axes at x = 12 or y = 12 to preserve symmetry. The 1.5-unit stroke scales to 1 px at 16 px. Use that width to optimise small sizes and leave the axis in place.

Leave at least 1.5 units of clear space between independent strokes and through cutouts. Allow 2.25 around small isolated marks when space permits. Join crossing parts cleanly. Remove a detail before reducing the stroke. Match the spacing of siblings such as arrows, chart axes and device frames.

Draw node rings at radius 3, measured to the stroke centre. Use 6 × 6 squares for sharp nodes. End connectors at the ring and keep the centre clear. Solid nodes follow the 7.5-unit outer diameter. The three load-balancer outputs use filled 6-unit shapes to leave 1.5 units between them.

## Optical balance

Round shapes can reach the full live area. Pull broad square faces inward and shorten the arms of crosses to compensate for their density. Centre a triangle by its visual mass, shifting a right-facing point slightly right. Balance a handle or tail by moving the main body away from it. Align repeated marks by their centres. Mirror directional pairs about the same axis and check the outside of projecting caps and acute joins.

## Styles

All paint inherits `currentColor`. Use `none` for unpainted surfaces. Keep the same metaphor and orientation across the five drawings. Redraw the paths for sharp and rounded. Changing caps and joins alone leaves the linear drawing intact.

| Style   | Construction                                                                                                                                                                                    |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| linear  | Use 1.5-unit strokes, flat butt caps, round joins and a 2.25-unit radius on typical panels. Use 0.75–1.5 for small fittings. Keep interiors open.                                               |
| solid   | Build a filled silhouette with transparent counters. Cut the defining detail out of the face. Give open gestures a broad, filled profile and preserve visible separation at intersections.      |
| duotone | Draw the complete glyph at full opacity over one filled surface at 24% opacity. On open gestures, add a circle or rounded square behind the strokes. Keep each arm and endpoint clear at 16 px. |
| rounded | Use 1.5-unit strokes, round caps and round joins. Soften panel radii to 3.75–4.5 units, shorten exposed ends where needed and ease changes of direction with curves.                            |
| sharp   | Use 1.5-unit strokes, square caps and mitred joins with a miter limit of 4. Square off nodes, bends and panel corners. Facet organic curves in 45° increments.                                  |

Inspect all five drawings at 16, 20, 24 and 48 px on white and dark tinted grounds. Check small counters, weight, centring and recognisability beside related icons. Rasterise the source and optimised SVGs at the same sizes and require identical pixels.

## Files and names

Use a short, singular kebab-case noun such as `git-branch`. Keep familiar control names such as `check` and put the direction or state last, as in `arrow-left` or `eye-off`. Use a plural only where the group is the subject.

Store each drawing in `src/svg/<style>/<name>.svg`. Keep the viewBox and paint explicit, omit fixed dimensions and mark the raw SVG decorative with `aria-hidden="true"`. For a meaningful inline icon, remove that attribute and supply a contextual name. The React and web component entries do this when given a title. Store one `src/meta/<name>.json` for the family. Choose one category, use tags for related concepts and reserve aliases for alternative search names.

```json
{
	"category": "development",
	"tags": ["git", "version-control"],
	"aliases": ["branch"]
}
```
