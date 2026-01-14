# AssetFlow – IT Asset & Device Management

<img width="1902" height="887" alt="IT-Asset-Manager" src="https://github.com/user-attachments/assets/40ff2927-0f61-462e-9189-dded4429c834" />


**AssetFlow** is a comprehensive, client-side IT Asset Management (ITAM) system designed to help organizations track hardware inventory, employee assignments, and warranty lifecycles in real-time. Built as a responsive Single Page Application (SPA), it provides a centralized dashboard to monitor the health and distribution of technical infrastructure.

---

## 🚀 Live Demo
> **Check out the live application here:** [Live Demo Link](https://wanadebotman.github.io/IT-Asset-Manager/)

---

## 🛠️ How It Works

The application operates as a standalone frontend system, utilizing modern JavaScript to handle data lifecycle management without a server.

### **1. Data Persistence (LocalStorage)**
AssetFlow uses the `localStorage` API to store three primary data arrays: `devices`, `employees`, and `assignments`. This ensures that even after a browser refresh, your inventory remains intact.
* **Save Mechanism:** The `save()` function stringifies JavaScript objects into JSON and updates the local storage keys whenever a change occurs.

### **2. Dynamic UI Rendering**
The app uses a Single Page Application (SPA) architecture where navigation links trigger the `showPage(pageId)` function. This toggles CSS classes to display the relevant section while hiding others, providing a fluid user experience without page reloads.

### **3. Smart Warranty Notification Logic**
The system includes a proactive alert engine:
* **Calculation:** The `daysUntil(dateStr)` function calculates the difference between the current date and the stored `warrantyExpiry`.
* **Categorization:** Items are flagged as "Danger" if expired or "Warning" if expiring within 30 days.
* **Real-time Updates:** Alerts are automatically recalculated every time the dashboard is rendered.

---

## ✨ Features

* **Executive Dashboard:** View total inventory, assigned assets, and critical warranty alerts at a glance.
* **Inventory Management:** Track asset tags, device types, purchase dates, and status (Active, Repair, Retired, Lost).
* **Employee Directory:** Maintain staff profiles and departments to link hardware to the correct personnel.
* **Smart Assignment System:** Link devices to Employee IDs with built-in functionality for unassigning and history tracking.
* **Responsive Design:** Fully optimized for desktop and mobile with a custom hamburger menu for small screens.

---

## 📂 Project Structure

* `index.html`: The core structure and SPA navigation layout.
* `styles.css`: Modern styling with CSS Grid, Flexbox, and mobile-first media queries.
* `script.js`: Core logic for data persistence, search filtering, and notification engines.

---

## ⚙️ Installation

1.  **Clone the repository**:
    ```bash
    git clone [https://github.com/WanadeBotman/AssetFlow.git](https://github.com/WanadeBotman/AssetFlow.git)
    ```
2.  **Launch**: Open `index.html` in any modern web browser.

---

### Developed by [sharkcxode](https://github.com/WanadeBotman)
