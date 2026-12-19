<div align="center">

# iPhone Widgets

**A small collection of useful Home Screen and Lock Screen widgets for Claude on iPhone and iPad.**

[![License: GPL-2.0-only](https://img.shields.io/badge/License-GPL--2.0--only-blue.svg?style=for-the-badge)](LICENSE)

</div>

## Overview

iPhone Widgets is a collection of lightweight widgets built for the Claude app on iOS and iPadOS 26.4 or later. Each widget lives in its own directory and consists of a JavaScript source file and a JSON configuration file.

The collection currently includes:

| Widget | Description | Network access |
| --- | --- | --- |
| **Server Status** | Checks whether a server responds, displays response time, and keeps a history of the last 24 checks. | HTTPS request to your configured host every 15 minutes |
| **World Population** | Estimates the world population and tracks progress toward the next 100-million milestone. | None |
| **Computing History** | Shows a computing landmark for the current date, or the next upcoming event. | None |

## Widgets

### Server Status

A simple status display for a server or other HTTPS endpoint. It considers any HTTP response below status 500 to mean that the host responded.

To configure it:

1. Open `server-status/widget.js`.
2. Change the `HOST` constant to your host name.
3. Open `server-status/widget.json` and set the matching host in the `hosts` array.
4. Make sure the endpoint is reachable over HTTPS on port 443.

The widget checks from the iPhone itself. If the server is only reachable through a VPN such as Tailscale, the phone must be connected to that VPN. A failed request cannot distinguish an offline server from a phone that cannot reach the network.

### World Population

An offline estimate based on the United Nations' *World Population Prospects 2024* mid-2025 population figure. It advances at a constant estimated rate of approximately 2.19 people per second.

This is a mathematical estimate, not a live census or real-time count. It will gradually diverge from published population estimates.

### Computing History

A hand-maintained list of computing milestones. The widget displays an event for the current date when one is listed; otherwise, it shows the next upcoming event.

To add or edit events, update the `EVENTS` list in `computing-history/widget.js`. Each entry follows this format:

```js
[month, day, year, "Event title", "Short description"]
```

Dates and historical details are maintained manually, so verify them independently before using them as a reference.

## Project layout

```text
iphone-widgets/
├── computing-history/
│   ├── widget.js
│   └── widget.json
├── server-status/
│   ├── widget.js
│   └── widget.json
├── world-population/
│   ├── widget.js
│   └── widget.json
├── LICENSE
└── README.md
```

- `widget.js` contains the widget implementation, written for JavaScriptCore with ES2022 features.
- `widget.json` contains the widget name, prompt, appearance notes, allowed hosts, and update schedule.

## Requirements

- Claude app on iPhone or iPad.
- iOS/iPadOS 26.4 or later.
- Network access is needed only for Server Status, and only to the host configured by the user.

## License

This project is licensed under the **GNU General Public License version 2 only**. See [LICENSE](LICENSE) for the full license text.

## Credits

Created with **Claude Sonnet 5.5** from requirements, direction, and feedback provided by **Reedman27**. The project is maintained by Reedman27.
