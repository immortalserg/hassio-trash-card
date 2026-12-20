# 🗑️ TrashCard Plus

[![GitHub Release][releases-shield]][releases]
[![License][license-shield]](LICENSE)
[![hacs_badge](https://img.shields.io/badge/HACS-CUSTOM-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)

![Project Maintenance][maintenance-shield]
[![GitHub Activity][commits-shield]][commits]
![downloads][downloads-badge]
![Build][build-badge]

<a href="https://www.buymeacoffee.com/idaho" target="_blank"><img src="https://www.buymeacoffee.com/assets/img/custom_images/white_img.png" alt="Buy Me A Coffee" style="height: auto !important;width: auto !important;" ></a>

---
<img width="510" alt="new-overview" src="https://github.com/idaho/hassio-trash-card/assets/664101/8adeaf6a-f236-4972-805d-e173c3aa554b">

---

### Never forget garbage collection day again!

TrashCard Plus is a custom Home Assistant card that displays your current and upcoming trash collection schedule.
It uses events contained within the local calendar integration to display the information.

**Features**
- Colors, icons and text for residual, organic, paper waste and recycling events.
- Colors and icons for all custom events.
- A filter for events.

## Pre-Requirements

TrashCard Plus requires:
- The [Home Assistant calendar integration](https://www.home-assistant.io/integrations/#calendar).

Once you have both of these installed, you can install TrashCard Plus either:
- Through HACS.
- Manually.

## Installation

### HACS

TrashCard Plus is an independent fork of the [original TrashCard](https://github.com/idaho/hassio-trash-card) by Florian Triebel. It can be installed alongside the original using a separate repository and custom element name. Add it as a custom repository in [HACS][hacs] (Home Assistant Community Store).

1.	Install HACS if you haven’t already.
2.	Open HACS in Home Assistant.
3. Open the menu and choose **Custom repositories**.
4. Add `https://github.com/immortalserg/hassio-trash-card-plus` with category **Dashboard**.
5. Find and install **TrashCard Plus** after a release is published.

### Manual

1. Download the latest [latest release][release-url] of `trashcard-plus.js` from the GitHub repository.
2. Add `trashcard-plus.js` into your config/www folder.

You must then add a reference to `trashcard-plus.js` in your Dashboard. There are two methods for doing this:

**Using the UI:** 

- _Settings_ → _Dashboards_ → _More Options icon_ → _Resources_ → _Add Resource_ → Set _Url_ as `/local/trashcard-plus.js` → Set _Resource type_ as `JavaScript Module`.
  
**Note:** If you do not see the Resources menu, you will need to enable _Advanced Mode_ in your _User Profile_

**Using YAML:**

Add following code to the `lovelace` section in configuration.yaml:


      ```yaml
      resources:
        - url: /local/trashcard-plus.js
          type: module
      ```

## Optional: built-in calendar panel

TrashCard Plus includes a separate optional global frontend module for the standard Home Assistant Calendar page. It recognizes and translates Luxembourg waste events, adds the matching icons and applies per-type colors. No calendar data is changed.

1. Install or update TrashCard Plus to 2.7.0 or later through HACS. HACS downloads both JavaScript assets in the release into `/config/www/community/hassio-trash-card-plus/`. No separate download is required.
2. Add the following to `configuration.yaml`, merging into your existing `frontend:` section if present:

```yaml
frontend:
  extra_module_url:
    - /hacsfiles/hassio-trash-card-plus/trashcard-plus-calendar.js
```

3. Restart Home Assistant and refresh the browser. The default calendar is `calendar.waste_collection_schedule_luxembourg`. Open the built-in Calendar panel from the sidebar.

Optional settings are URL parameters:

- `entities=calendar.my_waste,calendar.other_waste` — only the specified calendars are modified.
- `mode=icon` — color the icons instead of event backgrounds.
- `language=ru` — override the Home Assistant UI language (default: auto).
- `enabled=false` — disable the extension (or remove the module URL).

Example: `/hacsfiles/hassio-trash-card-plus/trashcard-plus-calendar.js?entities=calendar.my_waste&mode=icon&language=fr`.

The module is independent of the dashboard card resource. It changes event display only, not the event detail dialog or raw calendar titles, and uses the same nine-language waste dictionary. Unrecognized events and unrelated calendars retain their native rendering. This optional extension depends on the internal calendar component and may need adjustments if Home Assistant changes its frontend. With HACS, both files update together; refresh the browser cache after updating. For a manually installed card, download `trashcard-plus-calendar.js` into `/config/www/` and use `/local/trashcard-plus-calendar.js` instead. If the HACS URL returns 404, use HACS to redownload the release and verify both JavaScript files are present.

## Usage

### Create events in your calendar
In order for TrashCard Plus to display information, your garbage collection schedule needs to be added in the local calendar.
Creating a dedicated “Garbage collection” calendar for this purpose is a good way to keep things organised.

![image](https://github.com/user-attachments/assets/576d7446-c759-494b-996e-e60afd9210c7)

**Note:**
- When adding the dates, the events must be set to “Full day”.
- The event name (in the “summary” field) must be the same name as the type of collection event.
- Up to five different types of collection events are supported (Garbage, recycling, organic waste etc.).
- Repeating events are supported.

## Configuration

The TrashCard Plus cards can be configured using the Dashboard UI editor.

### Add a new card
1.	In the Dashboard UI, select "Edit Dashboard" in top right corner.
2.	Click the "+Add Card" button.
3.	Find the Custom: TrashCard Plus card in the list.
4.	Set the entity to the calendar that contains the collection events.
5.	Configure the display settings of the card using the options.

All the options listed below are available in the lovelace editor, but configuring via `yaml` is supported too.

| Name                | Type                                                | Default     | Description                                                                         |
| :------------------ | :-------------------------------------------------- | :---------- | :---------------------------------------------------------------------------------- |
| `entities`            | array of strings                                              | Required    | The calendar(s) containing the collection events.                        |
| `layout`            | string                                              | Optional    | Layout of the card. Vertical, horizontal and default layouts are supported.           |
| `fill_container`    | boolean                                             | `false`     | Fill container or not. Useful when card is in a grid, vertical or horizontal layout. |
| `filter_events`     | boolean                                             | `false`     | Filter and display events from the calendar by names (if at least one is defined). |
| `full_size`         | boolean                                             | `false`     | Show the card without the default card margins. |
| `drop_todayevents_from`         | time                                             | `10:00:00`     | From what time to hide all-day event (Format `hh:mm:ss`). |
| `use_summary`         | boolean                                             | `false`     | Shows the event summary instead of matched label. |
| `hide_time_range`         | boolean                                             | `false`     | Option to hide the time on events that aren't full day events. |
| `event_grouping`         | boolean                                             | `true`     | Only display the next event per pattern, otherwise all events during the selected time will be displayed.  |
| `next_days`         | number                                              | 2           | How many times the card will look into the future to find the next event. |
| `day_style`            | `default` or `counter` | `default`   | Option for how the date of an event should be displayed. `default` shows the date in date format and `counter` shows the number of days remaining before the event.       |
| `card_style`            | `card`, `chip` or `icon` | `card`   | Switch between the events style `Standard card`, `Chip card` or a new `Icon` predefined layout. |
| `alignment_style`            | `left`, `center`, `right` or `space` | `left`   | Switch between alignments on `Chip card` card_style. |
| `color_mode`            | `background` or `icon` | `background`   | Select whether the color settings should be applied to the background or to the icon. |
| `day_color_rules` | list of rules | none | Optional color overrides based on the number of calendar days before collection. First matching rule wins. |
| `refresh_rate`            | integer | 60   | Check for changes in the calendar every x minutes. By default it will check every 60 minutes. Values can be set from 5 to 1440. |
| `debug`            | boolean | `false`   | Option to enable debug mode to help fixing bugs ;) . |
| `icon_size`            | integer | 40 | Size of the icons in px if you choose `card_style` as `icon` . |
| `with_label`            | boolean | `true` | Option to display the label in the card or chip style. |
| `pattern`          | array of [Pattern](#pattern)                               | Required    | Pattern to detect the kind of trash and how to display it.|


#### Pattern



| Name                | Type                                                | Default     | Description                                                                         |
| :------------------ | :-------------------------------------------------- | :---------- | :---------------------------------------------------------------------------------- |
| `type`             | `organic`, `paper`, `recycle`, `waste`, `others`, `custom`        | Required    | Label which should be shown.  |
| `label`             | string       | Required    | The label that will be displayed.  |
| `icon`              | string       | Required    | The icon that will be displayed.  |
| `color`             | string       | Required    | The background color of the card. |
| `pattern`           | string       | Required    | Pattern used to detect and display an event type. (Is tested against the calendar entry title). |
| `picture`           | string       | Optional    | Picture URL do display an image instead of an icon. |

#### Other type trash configuration

| Name                | Type                                                | Default     | Description                                                                         |
| :------------------ | :-------------------------------------------------- | :---------- | :---------------------------------------------------------------------------------- |
| `icon`              | string                                              | Required    | The icon that will be displayed.  |
| `color`             | string                                              | Required    | The background color of the card. |

---

### Example calendar events
_The red and yellow bins are collected every fortnight on Thursdays. The red and green bins are collected every other fortnight on Thursdays._
![image](https://github.com/user-attachments/assets/6d72dce1-f2d4-4c7f-a4af-be42c95068b8)

### Example TrashCard Plus configuration that displays the events shown above
![image](https://github.com/user-attachments/assets/a40f01bb-3630-4a89-9eee-ac88bbd0d7e8)

### Output of the configuration above, using a custom picture instead of an icon
![image](https://github.com/user-attachments/assets/3edb54f2-7232-4d20-8b48-bc947e7abddc)


### Example YAML configuration

```yaml
type: custom:trash-card-plus
entities:
  - calendar.mags_abfuhrtermine
layout: vertical
event_grouping: true
drop_todayevents_from: '10:00:00'
next_days: 300
day_style: counter
card_style: card
color_mode: background
items_per_row: 4
refresh_rate: 60
with_label: true
filter_events: false
use_summary: false
hide_time_range: false
pattern:
  - label: Organic
    icon: mdi:flower
    pattern: braun
    color: light-green
    type: organic
  - label: Paper
    icon: mdi:newspaper-variant-multiple-outline
    color: indigo
    pattern: blau
    type: paper
  - label: Recycling
    pattern: gelb
    icon: mdi:recycle-variant
    color: amber
    type: recycle
  - pattern: grau
    icon: mdi:trash-can
    label: Waste
    color: dark-grey
    type: waste
  - icon: mdi:dump-truck
    color: purple
    type: others
  - label: Electric
    icon: mdi:electron-framework
    color: pink
    type: custom
    pattern: elektro
```

## Icons and Layouts

### Layout: icons
<img width="482" alt="layout-icons" src="https://github.com/idaho/hassio-trash-card/assets/664101/b1509694-7ece-49a4-8f84-6298731e315f">

### Layout: chips
<img width="1043" alt="layout-chips" src="https://github.com/idaho/hassio-trash-card/assets/664101/c420d073-c65d-41cc-8d47-c296c1c03fd4">

### Layout: cards
![layout-cards](https://github.com/idaho/hassio-trash-card/assets/664101/f3f3130c-172f-42dc-aaca-2bc0c9a3bc26)

### Using pictures instead of icons
<img width="1032" alt="with-image" src="https://github.com/idaho/hassio-trash-card/assets/664101/212537e0-65d3-4c2c-a25c-9431d7ff04b9">



<!-- Badges -->


[commits-shield]: https://img.shields.io/github/commit-activity/y/immortalserg/hassio-trash-card-plus.svg?style=for-the-badge
[commits]: https://github.com/immortalserg/hassio-trash-card-plus/commits/main
[license-shield]: https://img.shields.io/github/license/immortalserg/hassio-trash-card-plus.svg?style=for-the-badge
[maintenance-shield]: https://img.shields.io/maintenance/yes/2024.svg?style=for-the-badge
[releases-shield]: https://img.shields.io/github/release/immortalserg/hassio-trash-card-plus.svg?style=for-the-badge
[releases]: https://github.com/immortalserg/hassio-trash-card-plus/releases
[downloads-badge]: https://img.shields.io/github/downloads/immortalserg/hassio-trash-card-plus/total?style=for-the-badge
[build-badge]: https://img.shields.io/github/actions/workflow/status/immortalserg/hassio-trash-card-plus/build.yml?label=Build&style=for-the-badge




<!-- References -->
[home-assistant]: https://www.home-assistant.io/
[home-assitant-theme-docs]: https://www.home-assistant.io/integrations/frontend/#defining-themes
[hacs]: https://hacs.xyz
[ui-lovelace-minimalist]: https://ui-lovelace-minimalist.github.io/UI/
[release-url]: https://github.com/immortalserg/hassio-trash-card-plus/releases


### Collection-date colors

In the card editor, open **Collection-date colors** to add optional inclusive day ranges. Use the color swatches to open the system color picker for the background, text and icon; clear a field to retain its original style. CSS colors can still be entered manually. The equivalent YAML is:

```yaml
day_color_rules:
  - min_days: 0
    max_days: 1
    background: "#b71c1c"
    text_color: "#ffffff"
  - min_days: 2
    max_days: 2
    background: "#fdd835"
    text_color: "#212121"
```

Each rule supports optional CSS colors (`background`, `text_color` and `icon_color`).
The first matching rule takes priority; missing fields and unmatched items retain their
normal styling. Day zero is today and negative numbers represent past start dates.
For card-mod, the item host and its internal card/badge expose `data-days`
(e.g. `ha-card[data-days="2"]`); the existing classes remain available.


### Language

By default TrashCard Plus follows the Home Assistant language. Set `language: ru`
(or choose a language in Appearance) to override only this card. Regional
variants fall back to their base language; Portuguese supports both
`pt-PT` and `pt-BR`. French, German, Russian, Luxembourgish, Ukrainian,
Portuguese, Italian and Spanish include translations for the card and editor.
Calendar event titles and custom pattern labels are not automatically translated.

### Migrating or using both cards

Keep `type: custom:trash-card` for the upstream card. Use `type: custom:trash-card-plus` for this fork and keep the rest of the configuration. Internal element names are prefixed with `trash-card-plus-`; update any card-mod shadow DOM selectors that refer to them.

### Dashboard badge

Add **TrashCard Plus — Next collection** from the view's badge picker, or use this configuration under `badges:`:

```yaml
- type: custom:trash-card-plus-badge
  entities:
    - calendar.waste_collection
  next_days: 90
  day_style: counter
  color_mode: icon
  pattern:
    - type: paper
      pattern: Paper
      label: Paper
      icon: mdi:newspaper
      color: blue
    - type: others
      icon: mdi:trash-can-outline
      color: grey
```

The badge supports these appearance options:

| Option | Values | Default |
| --- | --- | --- |
| `badge_order` | `first`, `second`, `third` | `first` |
| `badge_same_day` | `single` (individual event), `count` (first plus +N), `all` (all events on the day) | `count` |
| `badge_display` | `icon`, `name` (icon and name), `date` (icon and date), `name_date` (icon, name and date) | `name_date` |

With `single`, the position selects an individual chronological event. With `count` or `all`, the position selects a distinct collection day, so three badges can show three different dates. The counter shows the number of additional distinct events on that date. In `all` mode, each event has its own icon, and names are displayed when the selected display mode includes names. Later dates are not counted. Hover over the badge to see all collection labels for that day. Copy calendar, pattern, language and day-color rules from an existing TrashCard Plus configuration if desired. The badge counts all matching calendar events on that date, regardless of `event_grouping`.

If no configured pattern matches a collection, TrashCard Plus (regular cards, chips, icons and dashboard badges) automatically recognizes common Luxembourg waste categories (including Papier/Carton, Verre, Valorlux and Biodéchets), assigns their icons and colors, and localizes the category name. Explicit pattern matches and custom fallback labels retain priority; enable `use_summary` to keep the original calendar title. Unrecognized event names are not translated. With event grouping enabled, distinct recognized waste categories are kept separate, and only the nearest collection within each automatically recognized category is shown.
