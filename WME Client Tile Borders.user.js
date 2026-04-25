// ==UserScript==
// @name         WME Client Tile Borders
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
// ==/UserScript==

(function () {
    'use strict';

    const LAYER_NAME = "Client Tile Borders";
    const CHECKBOX_NAME = "Client Tile Borders";
    const SETTINGS_KEY = "wmeCtb_Settings";
    window.SDK_INITIALIZED.then(initScript);
    function initScript() {
        if (!window.getWmeSdk) {
            throw new Error("WME SDK not available");
        }
        const wmeSDK = window.getWmeSdk({
            scriptId: "wme-client-tile-borders",
            scriptName: "WME Client Tile Borders",
        });
        console.log(`WME Client Tile Borders: SDK v.${wmeSDK.getSDKVersion()} on ${wmeSDK.getWMEVersion()} initialised`);
        let settings = loadSettings();
        function loadSettings() {
            const defaults = { Enabled: true };
            try {
                const raw = localStorage.getItem(SETTINGS_KEY);
                if (raw) {
                    return { ...defaults, ...JSON.parse(raw) };
                }
            }
            catch {
            }
            return defaults;
        }
        function saveSettings() {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        }
        function fixedDigits(num) {
            return Math.trunc(num * 100) / 100;
        }
        function toLatIndex(lat) {
            return Math.round(lat * 100 + 18000);
        }
        function fromLatIndex(idx) {
            return (idx - 18000) / 100;
        }
        function toLonIndex(lon) {
            return Math.round(lon * 100 + 9000);
        }
        function fromLonIndex(idx) {
            return (idx - 9000) / 100;
        }
        function addLayer() {
            wmeSDK.Map.addLayer({
                layerName: LAYER_NAME,
                styleRules: [
                    {
                        style: {
                            strokeColor: "gray",
                            strokeWidth: 2,
                            strokeDashstyle: "dash",
                        },
                    },
                    {
                        predicate: (_props, zoomLevel) => zoomLevel <= 6,
                        style: {
                            strokeColor: "gray",
                            strokeWidth: 1,
                            strokeDashstyle: "dash",
                        },
                    },
                    {
                        predicate: (_props, zoomLevel) => zoomLevel >= 17,
                        style: {
                            strokeColor: "#EDEDED",
                            strokeWidth: 2,
                            strokeDashstyle: "dash",
                        },
                    },
                ],
            });
        }
        function drawGridLines() {
            const [left, bottom, right, top] = wmeSDK.Map.getMapExtent();
            let latIdxStart = toLatIndex(fixedDigits(bottom)) - 1;
            let latIdxEnd = toLatIndex(fixedDigits(top)) + 1;
            let lonIdxStart = toLonIndex(fixedDigits(left)) - 1;
            let lonIdxEnd = toLonIndex(fixedDigits(right)) + 1;
            if (latIdxStart > latIdxEnd)
                [latIdxStart, latIdxEnd] = [latIdxEnd, latIdxStart];
            if (lonIdxStart > lonIdxEnd)
                [lonIdxStart, lonIdxEnd] = [lonIdxEnd, lonIdxStart];
            const minLon = fromLonIndex(lonIdxStart);
            const maxLon = fromLonIndex(lonIdxEnd);
            const minLat = fromLatIndex(latIdxStart);
            const maxLat = fromLatIndex(latIdxEnd);
            const features = [];
            for (let idx = latIdxStart; idx <= latIdxEnd; idx++) {
                const lat = fromLatIndex(idx);
                features.push({
                    id: `ctb-lat-${idx}`,
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: [
                            [minLon, lat],
                            [maxLon, lat],
                        ],
                    },
                    properties: {},
                });
            }
            for (let idx = lonIdxStart; idx <= lonIdxEnd; idx++) {
                const lon = fromLonIndex(idx);
                features.push({
                    id: `ctb-lon-${idx}`,
                    type: "Feature",
                    geometry: {
                        type: "LineString",
                        coordinates: [
                            [lon, minLat],
                            [lon, maxLat],
                        ],
                    },
                    properties: {},
                });
            }
            wmeSDK.Map.removeAllFeaturesFromLayer({ layerName: LAYER_NAME });
            wmeSDK.Map.addFeaturesToLayer({ layerName: LAYER_NAME, features });
        }
        function onCheckboxToggled(checked) {
            settings.Enabled = checked;
            wmeSDK.Map.setLayerVisibility({ layerName: LAYER_NAME, visibility: checked });
            if (checked) {
                drawGridLines();
            }
            else {
                wmeSDK.Map.removeAllFeaturesFromLayer({ layerName: LAYER_NAME });
            }
            saveSettings();
        }
        function addEventListeners() {
            wmeSDK.Events.on({
                eventName: "wme-map-move-end",
                eventHandler: () => {
                    if (settings.Enabled)
                        drawGridLines();
                },
            });
            wmeSDK.Events.on({
                eventName: "wme-map-zoom-changed",
                eventHandler: () => {
                    if (settings.Enabled)
                        drawGridLines();
                },
            });
            wmeSDK.Events.on({
                eventName: "wme-layer-checkbox-toggled",
                eventHandler: ({ name, checked }) => {
                    if (name === CHECKBOX_NAME) {
                        onCheckboxToggled(checked);
                    }
                },
            });
        }
        function init() {
            addLayer();
            wmeSDK.LayerSwitcher.addLayerCheckbox({
                name: CHECKBOX_NAME,
                isChecked: settings.Enabled,
            });
            wmeSDK.Map.setLayerVisibility({
                layerName: LAYER_NAME,
                visibility: settings.Enabled,
            });
            addEventListeners();
            wmeSDK.Events.on({
                eventName: "wme-map-data-loaded",
                eventHandler: () => {
                    if (settings.Enabled)
                        drawGridLines();
                },
            });
        }
        init();
    }

})();
