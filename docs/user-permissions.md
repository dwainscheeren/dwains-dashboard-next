# User Permissions

Dwains Dashboard Next can restrict behavior for non-admin users.

## Home Assistant Sidebar

You can hide the Home Assistant sidebar for non-admin users. Their own Home Assistant profile remains accessible.

## Dashboard Editing

You can prevent non-admin users from opening Dwains Dashboard settings or editing dashboard content.

## Who Can See What

Choose per room and per entity which users see it, in **Dashboard settings > User permissions > Who can see what**. Without a choice everyone sees it.

- A room that is hidden from someone is left out of the sidebar, the area menu, the overviews, the search and the counts. Its address does not open it either.
- An entity that is hidden from someone is left out of the rooms, the favorites, Today, the notices, the doorbell, the Devices page and the counts.
- This also applies to administrators, so you can tidy your own dashboard. The settings and edit mode list everything.
- Someone who is not an administrator and who may not see everything can not open the settings or edit mode.

This decides what Dwains Dashboard shows. It is **not** a Home Assistant permission: someone with an account can still reach an entity in other ways, for example on another dashboard or in the developer tools.

## Defaults

By default, non-admin users can see the Home Assistant sidebar and can use normal dashboard controls. Restrictions are opt-in and can be changed in Dashboard settings.
