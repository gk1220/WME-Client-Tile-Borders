// ==UserScript==
// @name         WME Client Tile Borders (dev)
// @namespace    https://greasyfork.org/en/users/32336-joyriding
// @version      2.0.0
// @description  Displays grid lines representing tile borders in the Waze Map Editor client.
// @author       Joyriding
// @match        https://www.waze.com/editor*
// @match        https://beta.waze.com/editor*
// @match        https://www.waze.com/*/editor*
// @match        https://beta.waze.com/*/editor*
// @exclude      https://www.waze.com/user/editor*
// @exclude      https://beta.waze.com/user/editor*
// @grant        none

// @require      file:///home/gerhard.kronstorfer/Waze/WME_scripts/wme-client-tile-borders/.out/main.user.js
// ==/UserScript==

// Voraussetzungen:
// 1. Den Pfad im @require-Feld auf den absoluten Pfad zur .out/main.user.js in diesem Repo anpassen.
// 2. In den Tampermonkey-Erweiterungseinstellungen (im Browser) "Zugriff auf lokale Dateien erlauben" aktivieren:
//    https://www.tampermonkey.net/faq.php?locale=en#Q204
// 3. Diesen Block (bis einschließlich ==/UserScript==) in Tampermonkeys Editor kopieren und speichern.
// 4. Beim Entwickeln: nach jedem Build (npm run compile) einfach die Seite neu laden.