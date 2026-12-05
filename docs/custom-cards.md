# Custom Cards

Custom cards let you add manual Home Assistant cards inside Dwains Dashboard Next.

## Where Custom Cards Can Be Added

Custom cards can be placed:

- At the top of an area
- Before generated cards in a domain section
- Between generated domain cards
- After generated cards in a domain section
- At the bottom of an area
- On Home, in the Custom cards section

## Editing

In [edit mode](edit-mode.html), select **Add card** to open the Home Assistant card picker. Browse by entity for suggestions or by card type for built-in cards, installed custom cards that register with Home Assistant, and manual YAML. The exact options follow your Home Assistant version.

Use the Home Assistant editor to configure a card. Select **Done** in DD Next to store the edit-mode changes on your dashboard. Drag a card to another place or group to change where it appears.

## Replace an entity or favorite card

In edit mode, use **Replace card** on a generated room tile or a pinned favorite. Choose a standard card or a community card from the Home Assistant picker. When you select a card by type, Home Assistant fills in the original entity on card types that accept an entity. Check the selection in the editor and select **Done** in DD Next after saving the card.

Room tiles and favorites have independent replacements. A favorite's card is also used in the Favorites group on its room page. Open the card menu in edit mode to edit the replacement, choose another card, or restore the original card. Restoring a room tile also brings back any blueprint replacement that applies to it.

## YAML

Custom cards use standard Home Assistant card YAML. For example:

```yaml
type: tile
entity: light.living_room
```

## Best Practice

Keep manual cards specific and intentional. Let Dwains Dashboard generate the common entities, then use custom cards for exceptions or richer controls.

## Dwains Dashboard 3 Compatibility

Next includes `custom:dwains-heading-card` for older Dwains Dashboard blueprints. It is built in and does not need to be downloaded separately.

```yaml
type: custom:dwains-heading-card
title: Living room
```
