# AssetFlow

AssetFlow is an IT asset tracker for a small office. It records the company's devices, who each one is assigned to and when each warranty runs out, so nothing expires unnoticed.

It runs entirely in the browser with plain HTML, CSS and JavaScript. There is no server, no build step and no sign-up.

**Live demo:** [wanadebotman.github.io/IT-Asset-Manager](https://wanadebotman.github.io/IT-Asset-Manager/)

![AssetFlow dashboard with summary cards, the warranty timeline and warranty alerts](docs/dashboard.jpg)

## Features

- **Dashboard.** Four summary cards: total devices, assigned devices, warranties ending in the next 30 days and expired warranties. Below them are a warranty alerts list, a count of devices by type and a bar showing devices by status.
- **Warranty timeline.** One row per device type. Each asset tag sits on the date its warranty ends over the next 12 months, with expired devices on the left and later ones on the right. Hover a tag for its details, or click it to open the device.
- **Devices.** A searchable table that can be filtered by status (Active, In repair, Retired, Lost). Each row shows the warranty end date, the days left and who has the device.
- **Employees.** Cards with each person's details and the asset tags assigned to them.
- **Assignments.** Pick an employee from a list to assign a device. The assignments page lists every link with its date, newest first.
- **Forms.** Adding a device or an employee uses custom drop-down menus and a calendar date picker. The forms check for missing fields, duplicate asset tags or employee numbers, and a warranty that ends before the purchase date.
- **Alerts bell.** Shows every warranty that has expired or ends within 30 days. Click one to jump to that device.
- **Works on phones.** The sidebar becomes a slide-out menu, tables turn into compact cards and the timeline scrolls sideways.

<p>
  <img src="docs/devices.jpg" alt="Devices table with asset tags, status, warranty and assigned employee" width="68%" />
  <img src="docs/phone.jpg" alt="AssetFlow dashboard on a phone" width="28%" />
</p>

## How it works

- **Storage.** Devices, employees and assignments are kept in the browser's `localStorage`, so they survive a refresh but stay on that one browser. On your first visit, AssetFlow loads sample data with dates relative to today, so some warranties are always close to running out.
- **Warranty status.** `daysUntil()` counts the days between today and a device's warranty end date. A negative number means the warranty has expired, and 0 to 30 means it ends soon. The dashboard, the timeline, the alerts and the devices table all use this one rule.
- **Pages.** Each section is a `<section>` that is shown or hidden by `showPage()`. The address bar keeps the page name (for example `#devices`), so a refresh or a shared link opens the same page.
- **Custom controls.** `controls.js` replaces the browser's own drop-downs and date fields with styled menus and a calendar. The original `<select>` and `<input>` elements still hold the values, so the forms work the same way and the controls can be used with the keyboard.

## Run it locally

```bash
git clone https://github.com/WanadeBotman/IT-Asset-Manager.git
cd IT-Asset-Manager
python3 -m http.server 8000
```

Then open http://localhost:8000. You can also open `index.html` straight from the folder.

To start again with fresh sample data, clear the site's storage in your browser's developer tools.

## Project structure

| File | What it does |
| --- | --- |
| `index.html` | Page layout, icons, forms and dialogs |
| `styles.css` | All styling, including the phone layout |
| `script.js` | Data, sample data, rendering, the timeline and all actions |
| `controls.js` | Custom drop-down menus and the date picker |
| `docs/` | Screenshots for this README |

## Built with

HTML, CSS and vanilla JavaScript, with the IBM Plex Sans and IBM Plex Mono fonts from Google Fonts.

Built by [WanadeBotman](https://github.com/WanadeBotman).
