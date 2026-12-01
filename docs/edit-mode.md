# Edit Mode

In the edit mode you arrange the dashboard where you see it, like the icons on a phone: the tiles move about, you drag them to another place and a minus takes them away. It works with a mouse, on a tablet or phone and with the keyboard.

![Dragging tiles and a section in the edit mode](screenshots/v1.17.0/edit-mode.gif)

## Start and Finish

- **Home**: tap the pencil at the top, or hold an empty place or the name of a section for a moment.
- **A room**: tap the pencil in the header of the room.

The bar at the bottom has everything to finish:

- **Done** stores your changes for everyone who uses this dashboard.
- **Undo** takes back the last step. Ctrl+Z or Cmd+Z does the same.
- **Cancel** goes back to how it was when you started, after a confirmation.

Nothing is stored until you finish. Leaving the dashboard, switching to another app or tab, or a wall tablet that goes back to Home, finishes as well and stores what you changed. When saving fails, for example without a connection, it is tried again and the edit mode comes back with your changes. When someone else changed other settings in the meantime, those are kept.

Editing is for administrators, because Home Assistant only lets them store a dashboard. It is not possible for a dashboard in YAML, for one without the Dwains Dashboard strategy, or while the [child lock](wall-tablet.html#child-lock) is on.

## Moving

- With a mouse: drag a tile.
- With a finger or a pen: hold it until it lifts, then drag. A quick swipe scrolls the page.
- Near the top or bottom of the screen the page scrolls along.
- With the keyboard: select a tile with Tab and move it with the arrow keys. Escape drops a tile you are dragging back in its place.

To move a whole section of Home, or a group of a room, drag its name. The sections fold while you drag, so they do not have to travel far.

## Home

| Section | What you can do |
| --- | --- |
| All sections | Move, hide with the minus, show again at the bottom of the page. |
| Favorites | Move, remove, add, make wide. A suggestion of Home Assistant has a plus that keeps it. |
| Scenes & scripts | Move, remove, add. |
| Areas | Move, hide and show again, make wide. On desktop the rooms are in the sidebar: move them there, within their floor. |
| Cameras | Move, hide and show again, make wide. |
| House information | Move the cards, hide and show them again. |
| To-do lists | Move, hide and show again. |
| Custom cards | Move, edit, remove, add. |

Moving a room changes the area order to **Custom order**. The button with the arrows makes a tile twice as wide; tap it again to make it normal.

## A Room

- Move the tiles within their group, and the groups among each other. In a room with one list without groups every tile can go everywhere.
- The minus hides a tile. It stays visible but faded in the edit mode, with a plus to show it again.
- Add a card at the top, at the bottom or in a group. Drag a card to another place or to another group, and edit it with the pencil.

Hiding a tile here is the same as hiding it in the room settings.
