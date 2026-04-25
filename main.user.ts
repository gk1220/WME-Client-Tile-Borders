import { WmeSDK, SdkFeature } from "wme-sdk-typings";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const LAYER_NAME = "Client Tile Borders";
const CHECKBOX_NAME = "Client Tile Borders";
const SETTINGS_KEY = "wmeCtb_Settings";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Settings {
    Enabled: boolean;
}

// ---------------------------------------------------------------------------
// Entry point – called after the WME SDK is ready
// ---------------------------------------------------------------------------
window.SDK_INITIALIZED.then(initScript);

function initScript(): void {
    if (!window.getWmeSdk) {
        throw new Error("WME SDK not available");
    }

    const wmeSDK: WmeSDK = window.getWmeSdk({
        scriptId: "wme-client-tile-borders",
        scriptName: "WME Client Tile Borders",
    });

    console.log(
        `WME Client Tile Borders: SDK v.${wmeSDK.getSDKVersion()} on ${wmeSDK.getWMEVersion()} initialised`
    );

    // -----------------------------------------------------------------------
    // Settings – persisted in localStorage
    // -----------------------------------------------------------------------
    let settings: Settings = loadSettings();

    function loadSettings(): Settings {
        const defaults: Settings = { Enabled: true };
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            if (raw) {
                return { ...defaults, ...(JSON.parse(raw) as Partial<Settings>) };
            }
        } catch {
            // ignore corrupt stored data
        }
        return defaults;
    }

    function saveSettings(): void {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }

    // -----------------------------------------------------------------------
    // Coordinate helpers
    // The tile grid aligns to 0.01-degree increments.
    // To avoid floating-point drift the coordinates are converted to integer
    // "index" values: index = value * 100 + offset (18 000 for lat, 9 000 for lon).
    // -----------------------------------------------------------------------

    /** Truncate to two decimal places (no rounding). */
    function fixedDigits(num: number): number {
        return Math.trunc(num * 100) / 100;
    }

    function toLatIndex(lat: number): number {
        return Math.round(lat * 100 + 18000);
    }

    function fromLatIndex(idx: number): number {
        return (idx - 18000) / 100;
    }

    function toLonIndex(lon: number): number {
        return Math.round(lon * 100 + 9000);
    }

    function fromLonIndex(idx: number): number {
        return (idx - 9000) / 100;
    }

    // -----------------------------------------------------------------------
    // Layer setup
    // Style rules are evaluated automatically by the SDK when the zoom level
    // changes, so we only need to redraw features when the map extent changes.
    // -----------------------------------------------------------------------
    function addLayer(): void {
        wmeSDK.Map.addLayer({
            layerName: LAYER_NAME,
            styleRules: [
                {
                    // Default: medium-gray dashed line, 2 px
                    style: {
                        strokeColor: "gray",
                        strokeWidth: 2,
                        strokeDashstyle: "dash",
                    },
                },
                {
                    // Very low zoom level → thinner lines
                    predicate: (_props, zoomLevel) => zoomLevel <= 6,
                    style: {
                        strokeColor: "gray",
                        strokeWidth: 1,
                        strokeDashstyle: "dash",
                    },
                },
                {
                    // High zoom level → very light lines so they don't distract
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

    // -----------------------------------------------------------------------
    // Grid drawing
    // -----------------------------------------------------------------------
    function drawGridLines(): void {
        // BBox format: [left, bottom, right, top] – all WGS 84
        const [left, bottom, right, top] = wmeSDK.Map.getMapExtent();

        // Truncate to the nearest 0.01° and build index range (+1 on each side
        // so the grid extends slightly beyond the visible area)
        let latIdxStart = toLatIndex(fixedDigits(bottom)) - 1;
        let latIdxEnd   = toLatIndex(fixedDigits(top))    + 1;
        let lonIdxStart = toLonIndex(fixedDigits(left))   - 1;
        let lonIdxEnd   = toLonIndex(fixedDigits(right))  + 1;

        if (latIdxStart > latIdxEnd) [latIdxStart, latIdxEnd] = [latIdxEnd, latIdxStart];
        if (lonIdxStart > lonIdxEnd) [lonIdxStart, lonIdxEnd] = [lonIdxEnd, lonIdxStart];

        const minLon = fromLonIndex(lonIdxStart);
        const maxLon = fromLonIndex(lonIdxEnd);
        const minLat = fromLatIndex(latIdxStart);
        const maxLat = fromLatIndex(latIdxEnd);

        const features: SdkFeature[] = [];

        // Horizontal lines (constant latitude)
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

        // Vertical lines (constant longitude)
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

    // -----------------------------------------------------------------------
    // Checkbox / visibility handler
    // -----------------------------------------------------------------------
    function onCheckboxToggled(checked: boolean): void {
        settings.Enabled = checked;
        wmeSDK.Map.setLayerVisibility({ layerName: LAYER_NAME, visibility: checked });

        if (checked) {
            drawGridLines();
        } else {
            wmeSDK.Map.removeAllFeaturesFromLayer({ layerName: LAYER_NAME });
        }

        saveSettings();
    }

    // -----------------------------------------------------------------------
    // Event listeners
    // -----------------------------------------------------------------------
    function addEventListeners(): void {
        // Redraw when the map is panned or zoomed (extent changes)
        wmeSDK.Events.on({
            eventName: "wme-map-move-end",
            eventHandler: () => {
                if (settings.Enabled) drawGridLines();
            },
        });

        wmeSDK.Events.on({
            eventName: "wme-map-zoom-changed",
            eventHandler: () => {
                if (settings.Enabled) drawGridLines();
            },
        });

        // React to the layer switcher checkbox
        wmeSDK.Events.on({
            eventName: "wme-layer-checkbox-toggled",
            eventHandler: ({ name, checked }) => {
                if (name === CHECKBOX_NAME) {
                    onCheckboxToggled(checked);
                }
            },
        });
    }

    // -----------------------------------------------------------------------
    // Init
    // -----------------------------------------------------------------------
    function init(): void {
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

        // Draw once the first map data batch has been fetched.
        // SDK_INITIALIZED fires before map tiles/data are ready, so we
        // must wait for wme-map-data-loaded before calling getMapExtent().
        wmeSDK.Events.on({
            eventName: "wme-map-data-loaded",
            eventHandler: () => {
                if (settings.Enabled) drawGridLines();
            },
        });
    }

    init();
}

