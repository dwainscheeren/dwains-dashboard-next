# Dashboard Settings

Dashboard settings are opened from the gear button in the dashboard header.

Type in the search field to find a settings page by name or topic, such as air advice. Clear the search to see every page again.

Save applies the settings you edited. Other changes saved in the meantime are preserved. If the same setting changed elsewhere, the editor keeps your draft and shows a conflict without saving over the newer value.

## Dashboard

Change the dashboard name and sidebar icon. **Start setup** goes through the questions of the [first setup](getting-started.html#first-setup) again; your other settings stay as they are.

## Appearance

- **Active tiles** decides how clearly a tile shows that something is on. It applies to the room pages, the favorites, the popups and the Devices page.
  - **Subtle**: only the icon and the switch show it.
  - **Tinted** (default): a light wash of the color of the device and a filled icon.
  - **Bold**: the whole tile lights up.
- **Graph on sensor tiles** (off by default) draws the last 24 hours of sensors with a number and a unit. Counters that only go up, such as an energy meter, have no graph. The readings come from the recorder of Home Assistant.
- **Special dates** adds light decorations that come and go by themselves: Christmas (6 to 30 December) and New Year (31 December and 1 January). They are off by default, never block a tap and stand still when the device asks for reduced motion.

## Doorbell

Show the camera on top of everything when someone rings, also over the screensaver.

- **Doorbell**: the event, binary sensor or button that changes when someone rings.
- **Camera**: the camera to show.
- **Show on**: all devices that have this dashboard open, or wall tablets only.
- **Close after**: 15, 30 (default), 60 or 120 seconds. The pin in the pop-up keeps it open.

Add a doorbell for every door. **Show the pop-up** tests it. The pop-up only appears while the dashboard is open, it is not a notification on your phone. What was already there when the page opened, or a press that Home Assistant repeats after a restart, does not open it.

## Home Page

Configure:

- Home section order
- Visible home sections, including **Now playing** and **Today**
- The calendars and to-do items of [Today](home-page.html#today)
- House information cards
- Favorites behavior
- Notifications visibility
- Weather and alarm display

The quickest way to arrange Home is the [edit mode](edit-mode.html) on the page itself. Here you drag a section to its new place; the list follows while you drag and the order is kept when you drop it. The move up/down buttons do the same with a keyboard or on touch screens. The **Favorites** row has a **Manage favorites** link to the Favorites page.

## Favorites

Pick the entities you always want at hand and choose whether Home Assistant's suggested favorites are added. Favorites appear on Home and, for the favorites of a room, at the top of that room page. The Home page and Areas settings link here with **Manage favorites**.

## Header And Status

Configure which status information appears in the header:

- Weather
- Notifications
- Alarm entity
- Home summary text
- [Notices](home-page.html#notices) at the top of Home
- **Not in the status**: entities that are left out of the status cards, badges and alerts

If no alarm entity is selected, no alarm chip is shown. **Show the alarm chip on the home page** hides the chip without removing the selected alarm. Removing the alarm turns the switch off; picking an alarm again turns it back on.

The Now playing bar is a section of the Home page and has its own switch for the room pages, see [Now playing](home-page.html#now-playing).

## Controls And Confirmations

### Tapping a tile

Choose what a tap on the tile of a light, switch, fan or input boolean does:

- **Open details** (default): a tap opens the details of Home Assistant. The switch on the tile turns it on or off.
- **Turn on or off**: a tap turns it on or off. Hold the tile for half a second to open the details. A right click, the menu key or Shift+F10 opens the details too.

This works on the room pages, the favorites on Home, the device popups and the Devices page. In rooms, favorites and popups you can also use the information button to open details directly. Covers, locks and other tiles keep opening the details on a tap. Moving your finger while holding scrolls the page and does not open anything. An entity that is unavailable opens its details instead of turning on or off. Cards replaced by a blueprint keep their own tap and hold actions.

### Master action confirmation

Choose which area-wide master controls, such as all lights in a room, ask for confirmation before they change every matching entity. The controls of a single entity work right away, unless it is in **Ask first**.

### Ask first

Entities you add here need a second tap within 4 seconds, so a brush against the screen does nothing. This works for every way to control them in Dwains Dashboard: the tile, its buttons, the popups, the Now playing bar and the Devices page. On the Devices page, and on cards replaced by a blueprint, the first tap uncovers the card. The details of Home Assistant itself do not ask. A group action that includes one of these entities always asks for confirmation, also when the master action confirmation of that group is off. Groups and scenes that contain one of these entities ask too. Stopping a cover always works right away. Cards you added yourself, such as custom cards and your own pages, are not covered.

### Child lock

Choose which entities can not be controlled while the child lock of a device is on. The child lock is turned on per device, see [Child lock](wall-tablet.html#child-lock). Groups and scenes that contain one of them are locked too. Group actions skip the locked entities and their details stay closed. Only stopping a cover that moves stays possible. Cards you added yourself are not covered here either.

## People

Choose which people are shown in Dwains Dashboard.

## Areas

### Air advice

Turn on **Air advice** in **Dashboard settings > Areas**. It is off by default. Home shows rooms with current advice, and room pages show the advice and available measurements. Disable it for an individual room in its settings. Areas marked as outdoor climate areas are skipped.

Expand **Room sensors** in the room settings to override the automatic CO₂, humidity or temperature sensor. Sensors can be from any brand as long as Home Assistant exposes the reading. With multiple automatic candidates, set the room's temperature and humidity sensors in Home Assistant or select specific sensors in DD Next.

- At 1200 ppm CO₂ or above, DD Next suggests airing the room.
- At 65% relative humidity or above, DD Next shows high humidity. It suggests airing to dry the room when indoor temperature and the dashboard's weather entity show that the outside air is sufficiently drier.
- At 26 °C or above, DD Next can suggest airing to cool the room if it is at least 2 °C cooler outside. These are dashboard rules of thumb.

When a supported SmartHomeShop release exposes an air advice sensor for a room linked to the same Home Assistant area, DD Next shows its advice automatically. If there are multiple advice sensors, choose one in the room settings. The course of an airing, shared window advice and supported actions come from the integration. If its advice becomes unavailable, DD Next uses the room's available measurements for basic advice. Set up SmartHomeShop notifications and the floor plan in the SmartHomeShop panel.

### Room display

Configure:

- Visible areas
- Area order mode:
  - **Home Assistant** follows the order configured in Home Assistant
  - **Custom order** stores a separate order for Dwains Dashboard
  - **Alphabetical** sorts areas by their localized name
- Area icons
- Area entity ordering
- Whether unavailable area entities are shown
- **Leave the room name out of entity names** (on by default): room pages, the Devices page and device lists show "Ceiling light" instead of "Living room Ceiling light". Only the whole room name at the start or end of a name is removed, also between brackets, so "Wohnzimmerlampe" stays as it is.
- Whether rooms with one climate entity show a thermostat in the room header (on by default)
- **Show favorites on room pages** (on by default)
- **Show Now playing on room pages**
- **Hide power and energy sensors on room pages** (off by default): room pages leave out sensors that measure power or energy, such as the Powercalc sensors of every lamp.
  - These are sensors with the `power` or `energy` device class, or without a device class a unit such as W or kWh. Sensors for current, voltage or a battery stay.
  - Only the cards of the room pages change. What the Energy page, the House power usage popup, the house total and the power badge of each room count stays the same (see [Main meter and circuits](devices.md#main-meter-and-circuits)), and favorites you picked stay visible.
  - When a room has nothing else, its page says the sensors are hidden and, if you can change the dashboard, offers a button to show them in that room. Right after a restart, while those sensors are still unavailable and unavailable entities are hidden (the default), the room shows the usual empty text.
  - While the setting is on, these sensors are also left out of the edit mode of a room page and of its count of hidden unavailable entities. Hide or show single ones in the room settings, which list every entity.
  - The exception of a room stays stored when you turn the setting off, and counts again when you turn it back on.

Custom order supports dragging on desktop and move up/down controls on touch devices. While you drag, the list follows the pointer; the order is saved when you drop. New areas that are added later are appended without changing the order of existing areas. The selected order is used consistently in the desktop sidebar, mobile area menu and area overviews. **Reset area list** shows hidden areas again and goes back to alphabetical order, after a confirmation.

### Room settings

Open an area to change how its page is built:

- Group entities by type, or show them in one freely ordered list.
- Reorder the type groups and the entities in them by dragging or with the move up/down buttons.
- Fold a group to keep the list short.
- Hide single entities, or a whole group with the eye button on the group header. The eye shows when a group is partly hidden. Hiding a group hides the entities it has now, so entities added later are still shown. A hidden power sensor is also left out of the power numbers of the dashboard; to only keep power and energy sensors off the room pages, use **Hide power and energy sensors on room pages** instead.
- **Show power and energy sensors in this room** appears when **Hide power and energy sensors on room pages** is on, and shows them on this room page anyway.
- **Use this type order for all rooms** copies the order of the type groups to every room, after you changed it.
- **Reset room layout** goes back to grouping by type in the default order and shows every entity again (power and energy sensors keep following **Hide power and energy sensors on room pages** and the exception of the room). Custom cards stay; cards placed between freely ordered entities move to the bottom.

## Devices Page

Configure:

- Whether unavailable entities are visible
- Whether the New devices menu is shown
- What the Devices page shows, in a tree of types, areas, devices and entities:
  - The eye of a type hides that type group.
  - The eye of an area or an entity hides those entities on the Devices page only. Rooms and Home keep showing them.
  - The switch of a device hides the complete device in all of Dwains Dashboard, like **Hide** in the New devices menu.
  - An eye shows when part of a type or area is hidden.

**Show everything again** clears hidden types, entities and devices, after a confirmation.

## Blueprint Replacements

Replace generated entity cards with blueprint cards for specific domains.

## User Permissions

Restrict what non-admin users can see or edit, and choose per room and per entity which users see it. See [User permissions](user-permissions.html).

## Support

Configure support links and SmartHomeShop links.

## Wall Tablet (This Device)

Turn the current browser into a wall tablet: hide the Home Assistant header and sidebar, return to Home after inactivity and show a screensaver with a clock, an image or a slideshow of your photos. These settings are stored on this device only and are applied right away, without saving. See [Wall tablet mode](wall-tablet.html).
