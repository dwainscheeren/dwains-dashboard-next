# Navigation

Dwains Dashboard Next has separate navigation behavior for desktop and mobile.

## Desktop

Desktop uses:

- Home
- Devices
- More pages
- Area sidebar

The area sidebar can be resized or collapsed. It starts collapsed when the available width is less than 900 pixels. The browser remembers your choice separately for narrow and wide layouts. When it is collapsed, areas are shown on the home page so the dashboard can be used in a more classic Dwains Dashboard layout.

Each area shows status badges: lights on, switches, covers, climate, media, fans, unlocked locks and motion, then one badge per alert type such as open windows, open doors, leaks and smoke. Urgent badges are red and come first, see [Status cards](home-page.md#status-cards). When not all badges fit, a **+N** badge shows how many are left out; a wider sidebar fits more, up to eight. The area cards on mobile show up to four badges.

## Mobile

Tap **Home** or **Devices** to switch pages. Tap the active tab again to open its picker from the bottom. The active button shows the current room or device group. A single extra page has its own button. Several pages share a **Pages** button.

Open **My Home > Mobile navigation** to choose a style. **Automatic** uses the Android bar on Android and the floating iOS bar elsewhere. You can override it for this account, dashboard and browser. On iOS you can slide the selection between tabs and release to switch. Android shows a fixed bar with labels and a highlight behind the selected icon. Both styles use the same pickers.

The standalone menu button opens the Home Assistant sidebar. Inside an area it becomes a back button to Home, and inside a device group it becomes a back button to the devices overview.

## Area Switching

On mobile, tap the active **Home** tab to see all rooms by floor. Inside a room the tab shows the room name. On desktop, areas are normally selected from the left area sidebar.

## Device Switching

On mobile, the Devices tab opens the devices overview first. Tap it again to see the list of groups from the bottom. From there you can open a specific device group such as lights, covers, people, maintenance or energy.
