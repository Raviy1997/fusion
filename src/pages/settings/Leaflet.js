import { useEffect, useRef, useState } from 'react'
import 'leaflet/dist/leaflet.css'
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast';
import { useSpinner } from 'src/context/SpinnerContext';
import { useNationalAccounts } from 'src/hooks/settings/NationalAccountsMap';
import { statesData } from 'src/data/statesData';


const LeafletMap = ({ isStateView, setIsStateView, isBoxDrawing, setIsBoxDrawing, isExport, setIsExport, isSelect, setIsSelect, removeActiveButton, setisDisabled, isSaved, setIsSaved }) => {
    const mapRef = useRef(null)

    const mapRegions = useNationalAccounts()
    const currentStateRef = useRef(null)
    const showAllZIPsInStateRef = useRef();

    const currentZipRef = useRef(null)
    const selectedZIPsRef = useRef([])
    const geojsonRef = useRef(null)
    const zipLayerRef = useRef(null)
    const selectedStatesRef = useRef([]);
    const regionAssignmentsRef = useRef({});
    const zipRegionAssignmentsRef = useRef({});
    const zipAssignmentModeRef = useRef('individual');
    const isSelectRef = useRef(isSelect);

    const regionsRef = useRef([]);
    const editableRegionNamesRef = useRef({});

    const renderSidebarLegendRef = useRef(() => { });
    const updateAllStylesRef = useRef(() => { });
    const saveRegionsRef = useRef(() => { });

    let regions = regionsRef.current;
    let editableRegionNames = editableRegionNamesRef.current;

    const zipOverlayLayerRef = useRef(null);
    const currentLegendRegionRef = useRef(null);

    const { setLoading } = useSpinner()

    const [zipCodeData, setZipCodeData] = useState(null);
    const [regionsData, setRegionsData] = useState([])
    const getRegionsData = mapRegions?.regions || []

    useEffect(() => {
        isSelectRef.current = isSelect;
    }, [isSelect]);

    useEffect(() => {
        const hasRegionInRegions = regionsData.some(item => item.type === "region");
        setisDisabled(!(getRegionsData.length || hasRegionInRegions));
    }, [getRegionsData, regionsData]);

    useEffect(() => {
        mapRegions.fetchSaveMapRegions()
    }, [])

    const fetchZipCodeData = async () => {
        setLoading(true)
        if (!zipCodeData) {
            try {
                const response = await fetch('/usaZipCodes.json', { cache: 'force-cache' });
                const data = await response.json();
                setZipCodeData(data);
                return data;
            } catch (error) {
                console.error("Error fetching ZIP code data:", error);
                return null;
            }
            finally {
                setLoading(false)
            }
        } else {
            setLoading(false)
            return zipCodeData;
        }
    };


    let stateView = true;

    let selectedStates = [];
    let selectedZIPs = []; // stores zip|stateFIPS
    let currentState = null;
    let zipLayer = null;
    let geojson = null;
    let regionAssignments = {};
    let zipRegionAssignments = {}; // key: zip|stateFIPS
    let currentZip = null;
    let deselectMode = false;
    let select = true; // true = select, false = deselect
    let mode = 'select'; // 'select' or 'deselect' <- these are the only two options
    let mixedStates = new Set();
    let regionAssignMode = false;
    let regionAssignState = null;
    let zipAssignmentMode = 'individual';





    // Add state abbreviations to each feature
    (function addStateAbbreviations() {
        const abbrevs = [
            { "name": "Alabama", "abbreviation": "AL" }, { "name": "Alaska", "abbreviation": "AK" }, { "name": "Arizona", "abbreviation": "AZ" }, { "name": "Arkansas", "abbreviation": "AR" }, { "name": "California", "abbreviation": "CA" }, { "name": "Colorado", "abbreviation": "CO" }, { "name": "Connecticut", "abbreviation": "CT" }, { "name": "Delaware", "abbreviation": "DE" }, { "name": "Florida", "abbreviation": "FL" }, { "name": "Georgia", "abbreviation": "GA" }, { "name": "Hawaii", "abbreviation": "HI" }, { "name": "Idaho", "abbreviation": "ID" }, { "name": "Illinois", "abbreviation": "IL" }, { "name": "Indiana", "abbreviation": "IN" }, { "name": "Iowa", "abbreviation": "IA" }, { "name": "Kansas", "abbreviation": "KS" }, { "name": "Kentucky", "abbreviation": "KY" }, { "name": "Louisiana", "abbreviation": "LA" }, { "name": "Maine", "abbreviation": "ME" }, { "name": "Maryland", "abbreviation": "MD" }, { "name": "Massachusetts", "abbreviation": "MA" }, { "name": "Michigan", "abbreviation": "MI" }, { "name": "Minnesota", "abbreviation": "MN" }, { "name": "Mississippi", "abbreviation": "MS" }, { "name": "Missouri", "abbreviation": "MO" }, { "name": "Montana", "abbreviation": "MT" }, { "name": "Nebraska", "abbreviation": "NE" }, { "name": "Nevada", "abbreviation": "NV" }, { "name": "New Hampshire", "abbreviation": "NH" }, { "name": "New Jersey", "abbreviation": "NJ" }, { "name": "New Mexico", "abbreviation": "NM" }, { "name": "New York", "abbreviation": "NY" }, { "name": "North Carolina", "abbreviation": "NC" }, { "name": "North Dakota", "abbreviation": "ND" }, { "name": "Ohio", "abbreviation": "OH" }, { "name": "Oklahoma", "abbreviation": "OK" }, { "name": "Oregon", "abbreviation": "OR" }, { "name": "Pennsylvania", "abbreviation": "PA" }, { "name": "Rhode Island", "abbreviation": "RI" }, { "name": "South Carolina", "abbreviation": "SC" }, { "name": "South Dakota", "abbreviation": "SD" }, { "name": "Tennessee", "abbreviation": "TN" }, { "name": "Texas", "abbreviation": "TX" }, { "name": "Utah", "abbreviation": "UT" }, { "name": "Vermont", "abbreviation": "VT" }, { "name": "Virginia", "abbreviation": "VA" }, { "name": "Washington", "abbreviation": "WA" }, { "name": "West Virginia", "abbreviation": "WV" }, { "name": "Wisconsin", "abbreviation": "WI" }, { "name": "Wyoming", "abbreviation": "WY" }
        ];
        statesData.features.forEach(f => {
            const ab = abbrevs.find(x => x.name === f.properties.name);
            if (ab) f.properties.abbrev = ab.abbreviation;
        });
    })();


    const style = (feature) => {
        const stateName = feature.properties.name;
        const stateFIPS = feature.id;
        let region = regionAssignmentsRef.current[stateName] || feature.properties.Region;
        const isActive = feature.properties.name === currentStateRef.current;
        const isSelected = selectedStatesRef.current.includes(stateName);
        // Default: state should be shown solid
        let showBackground = true;
        let effectiveRegion = region;

        // Gather all ZIP assignments for this state
        const stateZipKeys = Object.keys(zipRegionAssignmentsRef.current).filter(key => {
            const [, zipStateFIPS] = key.split('|');
            return String(zipStateFIPS) === String(stateFIPS);
        });

        if (stateZipKeys.length > 0) {
            // Get the state's current region assignment
            const stateRegion = regionAssignmentsRef.current[stateName] || feature.properties.Region;

            // Get all ZIP regions for this state
            const zipRegions = stateZipKeys.map(k => zipRegionAssignmentsRef.current[k]).filter(Boolean);
            const uniqueRegions = [...new Set(zipRegions)];

            // If we have ZIP assignments
            if (zipRegions.length > 0) {
                // If all ZIPs have the same region as the state, treat as if there are no custom ZIPs
                if (uniqueRegions.length === 1 && uniqueRegions[0] === stateRegion) {
                    showBackground = true;
                    effectiveRegion = stateRegion;
                    // Remove the ZIP assignments since they match the state's region
                    stateZipKeys.forEach(key => delete zipRegionAssignmentsRef.current[key]);
                    saveSelections();
                }
                // If all ZIPs have the same region but different from state, show that region
                else if (uniqueRegions.length === 1) {
                    showBackground = false;
                    effectiveRegion = uniqueRegions[0];
                }
                // If ZIPs have mixed regions, show as mixed
                else {
                    showBackground = false;
                }
            }
        }

        const color = getColorByRegion(effectiveRegion) || '#ffc107';

        return {
            fillColor: color,
            weight: isActive ? 3 : (isSelected ? 2 : 1),
            opacity: 1,
            color: isActive ? '#ffc107' : (isSelected ? '#000000ff' : '#666'),
            dashArray: isActive ? '' : (isSelected ? '3' : ''),
            fillOpacity: showBackground ? (isSelected ? 0.6 : 0.45) : 0
        };
    }

    const getColorByRegion = (region) => {
        if (!region) return 'white';
        // if (regions) {
        //     const found = regions.find(r => r.key === region);
        //     if (found) {
        //         console.log('Found color for region', region, ':', found.color);
        //         return found.color;
        //     } else {
        //         console.log('No region found for key:', region, 'Available regions:', regions.map(r => r.key));
        //     }
        // }
        if (regions) {
            const found = regions.find(r => r.key === region);
            if (found) {
                console.log('Found color for region', region, ':', found.color);
                return found.color;
            } else {
                console.log('No region found for key:', region, 'Available regions:', regions.map(r => r.key));
            }
        }
        return 'white';
    }


    const highlightFeature = (e) => {
        const layer = e.target;
        const feature = layer.feature;
        const stateName = feature.properties.name;
        const stateFIPS = feature.id;

        // Check if this state has custom ZIP assignments with different regions
        const stateZipKeys = Object.keys(zipRegionAssignmentsRef.current).filter(key => {
            const [zip, zipStateFIPS] = key.split('|');
            return String(zipStateFIPS) === String(stateFIPS);
        });

        let showBackground = true;
        if (stateZipKeys.length > 0) {
            const zipRegions = stateZipKeys.map(key => zipRegionAssignmentsRef.current[key]);
            const uniqueZipRegions = [...new Set(zipRegions)];
            if (uniqueZipRegions.length > 1) {
                // Custom ZIPs have different regions - hide state background
                showBackground = false;
            }
        }
        //border on hover
        layer.setStyle({
            weight: 3,
            color: '#ffc107',
            dashArray: '',
            opacity: 1,
            zIndex: 999999999999999999999
        });

        layer.bringToFront();
    }

    const resetHighlight = (e) => {
        if (geojsonRef.current && e?.target) {
            geojsonRef.current.resetStyle(e.target);
        }
    }

    const zoomToFeature = (e) => {
        mapRef.current.fitBounds(e.target.getBounds());
    }

    const saveSelections = () => {
        try {
            const selections = [
                ...selectedStatesRef.current.map(s => ({ type: 'state', value: s })),
                ...selectedZIPsRef.current.map(key => {
                    const [zip, stateFIPS] = key.split('|');
                    return { type: 'zip', value: key, zip, stateFIPS };
                }),
                ...Object.entries(regionAssignmentsRef.current).map(([state, region]) => ({
                    type: 'region',
                    state,
                    region
                })),
                ...Object.entries(zipRegionAssignmentsRef.current).map(([key, region]) => {
                    const [zip, stateFIPS] = key.split('|');
                    return { type: 'zip-region', zip, stateFIPS, region };
                })
            ];

            console.log('Saving selections:', selections);

            setRegionsData(selections)
            return selections;
        } catch (error) {
            console.error('Error saving selections:', error);
            throw error;
        }
    }

    const onEachFeature = (feature, layer) => {
        layer.on({
            mouseover: highlightFeature,
            mouseout: resetHighlight,
            click: function (e) {
                const stateName = feature.properties.name;
                const stateFIPS = feature.id;

                // Check if this state has any truly custom ZIP assignments (made in ZIP view)
                // Only count ZIPs that were individually assigned, not bulk assigned from state view
                const hasCustomZIPs = Object.keys(zipRegionAssignmentsRef.current).some(key => {
                    const [zip, zipStateFIPS] = key.split('|');
                    if (String(zipStateFIPS) !== String(stateFIPS)) return false;

                    // Check if this ZIP assignment differs from the state assignment
                    const zipRegion = zipRegionAssignmentsRef.current[key];
                    const stateRegion = regionAssignmentsRef.current[stateName];
                    return zipRegion !== stateRegion;
                });

                if (isSelectRef.current) {
                    if (!selectedStatesRef.current.includes(stateName)) {
                        selectedStatesRef.current.push(stateName);
                    }

                    // Allow region assignment for all states (including those with custom ZIPs)
                    if (!currentLegendRegionRef.current || currentLegendRegionRef.current === 'none') {
                        // Just select the state without assigning a region
                        console.log(`Selected state ${stateName} without region assignment`);
                    } else {
                        regionAssignmentsRef.current[stateName] = currentLegendRegionRef.current;
                        console.log(`Assigned state ${stateName} to region ${currentLegendRegionRef.current}`);
                    }
                } else {
                    selectedStatesRef.current = selectedStatesRef.current.filter(s => s !== stateName);

                    delete regionAssignmentsRef.current[stateName];
                    // In deselect mode, also clear any ZIP assignments for this state
                    Object.keys(zipRegionAssignmentsRef.current).forEach(key => {
                        const [zip, zipStateFIPS] = key.split('|');
                        if (String(zipStateFIPS) === String(stateFIPS)) {
                            delete zipRegionAssignmentsRef.current[key];
                        }
                    });
                }

                // Set only this state as currentState for red border
                currentStateRef.current = stateName;

                // Remove red border from all other states
                if (geojsonRef.current) {
                    geojsonRef.current.eachLayer(function (l) {
                        l.setStyle(style(l.feature));
                    });
                }
                // Only update this layer's style (will be red)
                layer.setStyle(style(feature));
                saveSelections();
            }
        });
        // Add permanent abbreviation label at the center of the state
        let abbrev = feature.properties.abbrev || feature.properties.STUSPS || feature.properties.name;

        // Special case for District of Columbia
        if (feature.properties.name === 'District of Columbia') {
            abbrev = 'DC';
        }
        if (layer.getBounds && typeof layer.getBounds === 'function') {
            const center = layer.getBounds().getCenter();
            const tooltip = L.tooltip({
                permanent: true,
                direction: 'center',
                className: 'state-label',
                interactive: false
            })
                .setContent(abbrev)
                .setLatLng(center);
            layer.bindTooltip(tooltip);
        }
    }


    const trashIcon = `
        <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 24 24">
        <path d="M9 3v1H4v2h1v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6h1V4h-5V3H9Zm1 4v11h2V7h-2Zm4 0v11h2V7h-2Z" />
        </svg>`;

    const editIcon = `
        <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="currentColor" viewBox="0 0 24 24">
        <path d="M3 17.25V21h3.75l11.06-11.06-3.75-3.75L3 17.25ZM21.41 6.34a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0L15.13 4.8l3.75 3.75 2.53-2.21Z" />
        </svg>`;

    const renderSidebarLegend = () => {
        if (!editableRegionNames) {
            editableRegionNames = {};
        }
        if (!regions) {
            regions = [];
        }
        const currentRegions = regions;
        const contentDiv = document.getElementById('sidebar-legend-content');
        let selectedKey = currentLegendRegionRef.current || null;
        contentDiv.innerHTML = `
            <div class="sidebar-legend-row${selectedKey === 'none' ? ' selected' : ''}" data-region="none">
            <i class="sidebar-legend-assignable" data-region="none" style="background:transparent; border: 2px solid #ccc;"></i>
            <span class="sidebar-region-label" data-region="none">None (Select Only)</span>
            <span class="sidebar-region-id-label" data-region="none"></span>
            <button class="sidebar-edit-region-btn" data-region="none" title="Edit region" style="display: none;">${editIcon}</button>
            <button class="sidebar-delete-region-btn" data-region="none" title="Delete region" style="display: none;">${trashIcon}</button>
            </div>
            ${currentRegions.length === 0 ? `<div style='color:#888; text-align:center; margin:10px 0;'>No regions yet.<br>Add one above!</div>` : ''}
            ${currentRegions.map(r => `
            <div class="sidebar-legend-row${selectedKey === r.key ? ' selected' : ''}" data-region="${r.key}">
                <i class="sidebar-legend-assignable" data-region="${r.key}" style="background:${r.color};"></i>
                <span class="sidebar-region-label" data-region="${r.key}">${editableRegionNames[r.key]}</span>
                <!-- <span class="sidebar-region-id-label" data-region="${r.key}">${r.id ? r.id : ''}</span> -->
                <button class="sidebar-edit-region-btn" data-region="${r.key}" title="Edit region">${editIcon}</button>
                <button class="sidebar-delete-region-btn" data-region="${r.key}" title="Delete region" ${currentRegions.length === 1 ? 'disabled' : ''}>${trashIcon}</button>
            </div>
            `).join('')}`;

        // Select region
        contentDiv.querySelectorAll('.sidebar-legend-assignable').forEach(el => {
            el.onclick = function () {
                currentLegendRegionRef.current = this.getAttribute('data-region');
                renderSidebarLegend();
            };
        });
        contentDiv.querySelectorAll('.sidebar-edit-region-btn').forEach(btn => {
            btn.onclick = function (e) {
                e.stopPropagation();
                contentDiv.querySelectorAll('input[type="text"], input[type="color"]').forEach(el => {
                    const parent = el.parentNode;
                    if (parent) renderSidebarLegend();
                });
                const regionKey = this.getAttribute('data-region');
                const row = contentDiv.querySelector(`.sidebar-legend-row[data-region='${regionKey}']`);
                const labelSpan = row.querySelector('.sidebar-region-label');
                const colorBox = row.querySelector('.sidebar-legend-assignable');
                const idLabel = row.querySelector('.sidebar-region-id-label');
                const oldName = labelSpan.textContent;
                const oldColor = colorBox.style.background;
                const region = currentRegions.find(r => r.key === regionKey);
                const oldId = region && region.id ? region.id : regionKey;
                const input = document.createElement('input');
                input.type = 'text';
                input.value = oldName;
                input.style.width = '110px';
                input.style.fontWeight = '700';
                input.style.fontSize = '1.1em';
                input.style.marginRight = '8px';
                const colorInput = document.createElement('input');
                colorInput.type = 'color';
                colorInput.value = rgbToHex(oldColor);
                colorInput.style.marginLeft = '6px';
                const idInput = document.createElement('input');
                idInput.type = 'text';
                idInput.value = oldId;
                idInput.style.width = '70px';
                idInput.style.marginLeft = '8px';
                idInput.maxLength = 32;
                idInput.placeholder = 'ID';
                idInput.title = 'Region ID (unique)';
                let blurTimeout = null;
                const finishEdit = () => {
                    editableRegionNames[regionKey] = input.value || oldName;
                    if (region) {
                        region.color = colorInput.value;
                        let newId = idInput.value.trim() || regionKey;
                        if (newId !== regionKey && currentRegions.some(r => r.id === newId && r.key !== regionKey)) {
                            alert('Region ID must be unique!');
                            idInput.focus();
                            return;
                        }
                        region.id = newId;
                    }
                    renderSidebarLegend();
                    // Update map colors immediately
                    if (geojsonRef.current) geojsonRef.current.setStyle(style);
                    if (zipLayerRef.current && zipLayerRef.current.options && zipLayerRef.current.options.style) {
                        zipLayerRef.current.eachLayer(l => l.setStyle(zipLayerRef.current.options.style(l.feature)));
                    }
                    if (zipOverlayLayerRef.current && zipOverlayLayerRef.current.options && zipOverlayLayerRef.current.options.style) {
                        zipOverlayLayerRef.current.eachLayer(l => l.setStyle(zipOverlayLayerRef.current.options.style(l.feature)));
                    }
                }
                const onBlur = () => {
                    blurTimeout = setTimeout(() => {
                        if (document.activeElement !== input && document.activeElement !== colorInput && document.activeElement !== idInput) {
                            finishEdit();
                        }
                    }, 0);
                }
                const onFocus = () => {
                    if (blurTimeout) clearTimeout(blurTimeout);
                }
                input.onkeydown = function (ev) {
                    if (ev.key === 'Enter') input.blur();
                };
                input.onblur = onBlur;
                input.onfocus = onFocus;
                colorInput.oninput = function () {
                    colorBox.style.background = colorInput.value;
                };
                colorInput.onblur = onBlur;
                colorInput.onfocus = onFocus;
                // idInput.onkeydown = function (ev) {
                //     if (ev.key === 'Enter') idInput.blur();
                // };
                // idInput.onblur = onBlur;
                // idInput.onfocus = onFocus;
                labelSpan.style.display = 'none';
                if (idLabel) idLabel.style.display = 'none';
                labelSpan.parentNode.insertBefore(input, labelSpan);
                labelSpan.parentNode.insertBefore(colorInput, labelSpan);
                // labelSpan.parentNode.insertBefore(idInput, labelSpan);
                input.focus();
            };
        });
        // Delete region button
        contentDiv.querySelectorAll('.sidebar-delete-region-btn').forEach(btn => {
            btn.onclick = function (e) {
                e.stopPropagation();
                const regionKey = this.getAttribute('data-region');
                if (currentRegions.length === 1) return;
                delete editableRegionNames[regionKey];
                const idx = currentRegions.findIndex(r => r.key === regionKey);
                if (idx !== -1) currentRegions.splice(idx, 1);
                renderSidebarLegend();
            };
        });
        // Add region button
        const addBtn = document.getElementById('sidebar-add-region-btn');
        if (addBtn) {
            // Remove existing listeners by replacing the element
            const newAddBtn = addBtn.cloneNode(true);
            addBtn.parentNode.replaceChild(newAddBtn, addBtn);

            newAddBtn.onclick = function () {
                let nextNumber = 1;
                while (currentRegions.some(r => r.id == nextNumber)) {
                    nextNumber++;
                }

                const newKey = 'region_' + nextNumber;
                editableRegionNames[newKey] = 'New Region';
                currentRegions.push({
                    key: newKey,
                    color: '#FF0000',
                    id: nextNumber.toString()
                });
                currentLegendRegionRef.current = newKey;
                renderSidebarLegend();
            };
        }

    }


    //     function handleEditRegion(e) {
    //         e.stopPropagation();
    //         const regionKey = e.currentTarget.getAttribute('data-region');
    //         const row = document.querySelector(`.sidebar-legend-row[data-region='${regionKey}']`);
    //         if (!row || row.classList.contains('editing')) return; // Already editing or row not found

    //         renderSidebarLegend(); // Redraw to remove any other edit forms

    //         const freshRow = document.querySelector(`.sidebar-legend-row[data-region='${regionKey}']`);
    //         freshRow.classList.add('editing');

    //         const region = window.regions.find(r => r.key === regionKey);
    //         const oldName = window.editableRegionNames[regionKey];
    //         const oldId = region.id || '';
    //         const oldColor = region.color;

    //         const formHTML = `
    //       <div class="edit-form-container">
    //           <input type="color" value="${oldColor}" class="edit-region-color-input">
    //           <div class="edit-form-inputs">
    //               <input type="text" value="${oldName}" class="edit-region-name-input" placeholder="Region Name">
    //               <input type="text" value="${oldId}" class="edit-region-id-input" placeholder="Region ID">
    //           </div>
    //           <div class="edit-form-buttons">
    //               <button class="save-edit-btn"><i class="fa fa-check"></i></button>
    //               <button class="cancel-edit-btn"><i class="fa fa-times"></i></button>
    //           </div>
    //       </div>
    //   `;

    //         freshRow.innerHTML = formHTML;

    //         // Append preset color swatches
    //         const swatchesHtml = PRESET_REGION_COLORS.map(c => `<div class="preset-color" data-color="${c}" style="background:${c};"></div>`).join('');
    //         freshRow.querySelector('.edit-form-container').insertAdjacentHTML('beforeend', `<div class="preset-colors">${swatchesHtml}</div>`);
    //         freshRow.querySelectorAll('.preset-color').forEach(el => {
    //             el.addEventListener('click', () => {
    //                 const color = el.getAttribute('data-color');
    //                 freshRow.querySelector('.edit-region-color-input').value = color;
    //             });
    //         });

    //         freshRow.querySelector('.save-edit-btn').onclick = () => {
    //             const newName = freshRow.querySelector('.edit-region-name-input').value.trim();
    //             const newId = freshRow.querySelector('.edit-region-id-input').value.trim();
    //             const newColor = freshRow.querySelector('.edit-region-color-input').value;

    //             if (newName) {
    //                 window.editableRegionNames[regionKey] = newName;
    //                 region.name = newName;
    //                 region.id = newId;
    //                 region.color = newColor;
    //                 renderSidebarLegend();
    //                 updateAllStylesRef.current();
    //                 saveRegionsRef.current();
    //             }
    //         };

    //         freshRow.querySelector('.cancel-edit-btn').onclick = () => {
    //             renderSidebarLegend();
    //         };
    //     }

    const addRegion = () => {
        if (!regions) regions = []

        let nextNumber = 1
        while (regions.some(r => r.id === nextNumber.toString())) {
            nextNumber++
        }

        const newKey = 'region_' + Date.now()
        const newRegion = {
            key: newKey,
            name: 'New Region',
            color: '#FF0000',
            id: 1,
        }

        if (!editableRegionNames) {
            editableRegionNames = {}
        }

        editableRegionNames[newKey] = newRegion.name
        regions.push(newRegion)
        currentLegendRegionRef.current = newKey

        if (typeof renderSidebarLegendRef.current === 'function') {
            renderSidebarLegendRef.current();
        }
        if (typeof updateAllStylesRef.current === 'function') {
            updateAllStylesRef.current();
        }
        if (typeof saveRegionsRef.current === 'function') {
            saveRegionsRef.current();
        }
    }


    // function handleDeleteRegion(e) {
    //     e.stopPropagation();
    //     const regionKey = e.currentTarget.getAttribute('data-region');
    //     if (window.regions.length <= 1) return;

    //     if (confirm('Are you sure you want to delete this region? This will clear all its assignments and cannot be undone.')) {
    //         // Clear assignments for this region
    //         Object.keys(window.regionAssignments).forEach(state => {
    //             if (window.regionAssignments[state] === regionKey) {
    //                 delete window.regionAssignments[state];
    //             }
    //         });
    //         Object.keys(window.zipRegionAssignments).forEach(zip => {
    //             if (window.zipRegionAssignments[zip] === regionKey) {
    //                 delete window.zipRegionAssignments[zip];
    //             }
    //         });

    //         // Remove region
    //         const index = window.regions.findIndex(r => r.key === regionKey);
    //         if (index > -1) {
    //             window.regions.splice(index, 1);
    //         }
    //         delete window.editableRegionNames[regionKey];

    //         if (window.currentLegendRegion === regionKey) {
    //             window.currentLegendRegion = null;
    //         }

    //         renderSidebarLegend();
    //         updateAllStylesRef.current();
    //         saveRegionsRef.current();
    //         saveAssignments();
    //     }
    // };

    const rgbToHex = (color) => {
        if (!color) return '#000000';
        if (color[0] === '#') return color;
        const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (rgbMatch) {
            const r = parseInt(rgbMatch[1], 10);
            const g = parseInt(rgbMatch[2], 10);
            const b = parseInt(rgbMatch[3], 10);
            return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
        }
        const d = document.createElement('div');
        d.style.color = color;
        document.body.appendChild(d);
        const computed = getComputedStyle(d).color;
        document.body.removeChild(d);
        const match = computed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (match) {
            const r = parseInt(match[1], 10);
            const g = parseInt(match[2], 10);
            const b = parseInt(match[3], 10);
            return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
        }
        return '#000000';
    }


    useEffect(() => {
        const sidebarLegendDiv = document.createElement('div');
        sidebarLegendDiv.id = 'sidebar-legend';
        document.body.appendChild(sidebarLegendDiv);

        const sidebarLegendStyle = document.createElement('style');
        sidebarLegendStyle.textContent = `
            #sidebar-legend {
            position: absolute;
            right: 32px;
            bottom: 32px;
            min-width: 260px;
            max-width: 340px;
            width: auto;
            height: auto;
            background: #fff;
            // border: 1.5px solid #d1d5db;
            border-radius: 10px;
            box-shadow: 0 4px 24px rgba(1,48,71,0.13);
            z-index: 10010;
            font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
            padding: 0;
            overflow: visible;
            pointer-events: auto;
            }
            #sidebar-legend > * {
            pointer-events: auto;
            }
            #sidebar-legend-header {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px 18px 8px 18px;
            border-bottom: 1px solid #e0e0e0;
            background: #fff;
            }
            .legend-icon {
            color: #4171c7;
            font-size: 1.1em;
            margin-right: 4px;
            }
            .legend-title {
            font-size: 1.08em;
            font-weight: 700;
            color: #1a2636;
            letter-spacing: 0.2px;
            flex: 1;
            }
            #sidebar-add-region-btn {
            font-size: 1em !important;
            background: none;
            border: none;
            cursor: pointer;
            color: #4171c7;
            border-radius: 5px;
            padding: 3px 7px;
            margin: 0 0 0 8px;
            transition: background 0.15s, color 0.15s;
            font-weight: 600;
            box-shadow: none;
            display: flex;
            align-items: center;
            gap: 4px;
            }
            #sidebar-add-region-btn:hover {
            background: #f0f4fa;
            color: #274a7a;
            }
            #sidebar-legend-content {
            padding: 10px 18px 12px 18px;
            background: #fff;
            max-height: 320px;
            overflow-y: auto;
            }
            .sidebar-legend-row {
            display: flex;
            align-items: center;
            margin-bottom: 7px;
            padding: 0;
            border-radius: 0;
            background: none;
            border: none;
            box-shadow: none;
            position: relative;
            cursor: pointer;
            min-width: 0;
            max-width: 100%;
            }
            .sidebar-legend-assignable {
            width: 16px !important;
            height: 16px !important;
            display: inline-block;
            margin-right: 10px !important;
            vertical-align: middle;
            cursor: pointer;
            border-radius: 3px;
            border: 1.5px solid #e0e0e0;
            box-shadow: none;
            transition: outline 0.15s, border-color 0.15s;
            }
            .sidebar-region-label {
            vertical-align: middle;
            font-size: 1em;
            font-weight: 700;
            color: #1a2636;
            margin-right: 8px;
            letter-spacing: 0.1px;
            text-shadow: none;
            transition: color 0.12s;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            }
            .sidebar-region-id-label {
            vertical-align: middle;
            font-size: 0.95em;
            color: #6b7280;
            margin-left: 0;
            font-weight: 400;
            background: none;
            border-radius: 0;
            padding: 0;
            letter-spacing: 0.1px;
            box-shadow: none;
            }
            .sidebar-edit-region-btn, .sidebar-delete-region-btn {
            margin-left: 6px !important;
            font-size: 0.98em !important;
            background: none;
            border: none;
            cursor: pointer;
            vertical-align: middle;
            color: #4171c7;
            padding: 2px 4px;
            border-radius: 4px;
            transition: background 0.12s, color 0.12s;
            outline: none;
            }
            .sidebar-edit-region-btn:hover {
            background: #f0f4fa;
            color: #274a7a;
            }
            .sidebar-delete-region-btn:hover { z 
            background: #ffeaea;
            color: #d0021b;
            }
            .sidebar-delete-region-btn[disabled] {
            color: #b0bec5;
            cursor: not-allowed;
            background: none;
            }`;
        document.head.appendChild(sidebarLegendStyle)

        if (!mapRef.current) {
            const L = require('leaflet');
            require('@geoman-io/leaflet-geoman-free');

            const map = L.map('map', {
                center: [37.8, -96],
                zoom: 4,
                zoomControl: false
            });

            // L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            //     attribution: '&copy; OpenStreetMap contributors',
            // }).addTo(map);

            L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: 'Population data &copy; <a href="http://census.gov/">US Census Bureau</a>'
            }).addTo(map);

            mapRef.current = map;

            // Delay showStateView to ensure DOM and Leaflet are ready
            setTimeout(async () => {
                const data = await fetchZipCodeData();
                if (!data) return
                if (isStateView) showStateView(data)
                else showZIPView(data)
            }, 300);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove()
                mapRef.current = null
            }
            if (sidebarLegendDiv && sidebarLegendDiv.parentNode) {
                sidebarLegendDiv.parentNode.removeChild(sidebarLegendDiv)
            }
            if (sidebarLegendStyle && sidebarLegendStyle.parentNode) {
                sidebarLegendStyle.parentNode.removeChild(sidebarLegendStyle)
            }
        }
    }, [])

    const showAllZIPsInState = () => {
        if (!currentStateRef.current) {
            alert('Please select a state first!');
            return;
        }

        console.log('Showing all ZIPs in state:', currentStateRef.current);

        setIsStateView(false);
        showZIPView();
    }


    // window.showAllZIPsInState = showAllZIPsInState;


    const createUnifiedZipStyle = (feature, isStateView = false) => {
        const zip = feature.properties.ZCTA5CE10;
        const stateFIPS = feature.properties.STATEFP10;
        const key = zip + '|' + stateFIPS;

        // Get region assignment (custom or inherited from state)
        let region = zipRegionAssignmentsRef.current[key];
        if (!region) {
            // Fall back to owning state's region
            const stateFeature = statesData.features.find(f => String(f.id) === String(stateFIPS));
            const stateNameForZip = stateFeature ? stateFeature.properties.name : null;
            region = stateNameForZip ? (regionAssignmentsRef.current[stateNameForZip] || stateFeature?.properties.Region) : null;
        }

        const isActive = zip === currentZipRef.current;
        const isSelected = selectedZIPsRef.current.includes(key);
        const hasCustomAssignment = key in zipRegionAssignmentsRef.current;
        const regionColor = getColorByRegion(region) || (isStateView ? '#ffc107' : '#cccccc');

        return {
            color: isActive ? '#ffc107' : (isSelected ? '#bbbbbb' : '#222e3a'),
            weight: isActive ? 3 : (isSelected ? 1 : 1.2),
            dashArray: isActive ? '' : '3',
            fillColor: regionColor,
            fillOpacity: hasCustomAssignment ? 0.7 : (isStateView ? 0.35 : 0.4),
            opacity: 1,
            zIndex: 1000
        };
    }


    const createUnifiedZipClickHandler = (feature, layer, styleFunction) => {
        const zip = feature.properties.ZCTA5CE10;
        const stateFIPS = feature.properties.STATEFP10;
        layer.bindPopup(`ZIP Code: ${zip}`);

        layer.on('click', function (e) {
            const key = zip + '|' + stateFIPS;
            console.log('ZIP clicked:', zip, 'Mode:', isSelect ? 'SELECT' : 'DESELECT',
                'Assignment Mode:', zipAssignmentModeRef.current, 'Current region:', currentLegendRegionRef.current);

            if (isSelectRef.current) {
                if (!currentLegendRegionRef.current || currentLegendRegionRef.current === 'none') {
                    // Select ZIP without region assignment
                    if (!selectedZIPsRef.current.includes(key)) {
                        selectedZIPsRef.current.push(key);
                    }
                    console.log(`Selected ZIP ${zip} without region assignment`);
                } else {
                    if (zipAssignmentModeRef.current === 'individual') {
                        // Individual ZIP mode
                        if (!selectedZIPsRef.current.includes(key)) {
                            selectedZIPsRef.current.push(key);
                            console.log('Added ZIP to selection:', zip);
                        }
                        zipRegionAssignmentsRef.current[key] = currentLegendRegionRef.current;
                        console.log('Assigned ZIP', zip, 'to region', currentLegendRegionRef.current);
                    } else {
                        // State-wide ZIP mode
                        const stateZIPs = [];
                        zipLayerRef.current.eachLayer(zipLyr => {
                            const zipStateFIPS = zipLyr.feature.properties.STATEFP10;
                            if (String(zipStateFIPS) === String(stateFIPS)) {
                                const zipCode = zipLyr.feature.properties.ZCTA5CE10;
                                const zipKey = `${zipCode}|${zipStateFIPS}`;
                                stateZIPs.push({ layer: zipLyr, key: zipKey });
                            }
                        });

                        // Assign region to all non-custom ZIPs in the state
                        stateZIPs.forEach(zipItem => {
                            // Skip if custom-assigned
                            if (zipRegionAssignmentsRef.current[zipItem.key]) return;

                            if (!selectedZIPsRef.current.includes(zipItem.key)) {
                                selectedZIPsRef.current.push(zipItem.key);
                            }
                            zipRegionAssignmentsRef.current[zipItem.key] = currentLegendRegionRef.current;
                            console.log('Assigned ZIP', zipItem.key.split('|')[0], 'to region', currentLegendRegionRef.current);


                            const newStyle = styleFunction(zipItem.layer.feature);
                            zipItem.layer.setStyle(newStyle);
                        });

                        console.log(`Assigned region to all non-custom ZIPs in state`);
                        saveSelections();
                        return; // Skip the rest of the function
                    }
                }
            } else {
                // Deselect mode - remove from selection and clear region assignment
                const idx = selectedZIPsRef.current.indexOf(key);
                if (idx !== -1) {
                    selectedZIPsRef.current.splice(idx, 1);
                    console.log('Removed ZIP from selection:', zip);
                }
                delete zipRegionAssignmentsRef.current[key];
                console.log('Removed region assignment for ZIP:', zip);
            }

            currentZipRef.current = zip;

            // Update ZIP styles
            if (zipLayerRef.current) {
                zipLayerRef.current.eachLayer(function (l) {
                    const newStyle = styleFunction(l.feature);
                    l.setStyle(newStyle);
                });
            }

            // Update state styles for transparency
            if (geojsonRef.current) {
                geojsonRef.current.eachLayer(function (l) {
                    l.setStyle(style(l.feature));
                });
            }

            console.log('Updated ZIP styles. Selected ZIPs:', selectedZIPsRef.current.length);
            saveSelections();
        });
    }

    const handleBoxSelect = (rectLayer) => {
        if (!mapRef.current) {

            const L = require('leaflet');
            require('@geoman-io/leaflet-geoman-free');

            mapRef.current = L.map('map', {
                center: [37.8, -96],
                zoom: 4,
                zoomControl: false
            })
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapRef.current)
        }

        const map = mapRef.current
        const bounds = rectLayer.getBounds();

        let hits = 0;
        if (isStateView && geojsonRef.current) {
            geojsonRef.current.eachLayer(stateLyr => {
                if (bounds.intersects(stateLyr.getBounds())) {
                    const stateName = stateLyr.feature.properties.name;
                    if (isSelectRef.current) {
                        // Select mode - add to selection
                        if (!selectedStatesRef.current.includes(stateName)) {
                            selectedStatesRef.current.push(stateName);
                        }

                        if (currentLegendRegionRef.current) regionAssignmentsRef.current[stateName] = currentLegendRegionRef.current;
                    } else {
                        // Deselect mode - remove from selection
                        const idx = selectedStatesRef.current.indexOf(stateName);
                        if (idx !== -1) {
                            selectedStatesRef.current.splice(idx, 1);
                            delete regionAssignmentsRef.current[stateName];
                        }
                    }
                    hits++;
                }
            });
            currentStateRef.current = selectedStatesRef.current.length ? selectedStatesRef.current[selectedStatesRef.current.length - 1] : null;
            geojsonRef.current.eachLayer(l => l.setStyle(style(l.feature)));
        }
        if (!isStateView && zipLayerRef.current) {
            zipLayerRef.current.eachLayer(zipLyr => {
                if (bounds.intersects(zipLyr.getBounds())) {
                    const zip = zipLyr.feature.properties.ZCTA5CE10;
                    const stateFIPS = zipLyr.feature.properties.STATEFP10;
                    const key = zip + '|' + stateFIPS;
                    if (isSelectRef.current) {
                        // Select mode - add to selection
                        if (!selectedZIPsRef.current.includes(key)) {
                            selectedZIPsRef.current.push(key);
                        }
                        if (currentLegendRegionRef.current) zipRegionAssignmentsRef.current[key] = currentLegendRegionRef.current;
                    } else {
                        // Deselect mode - remove from selection
                        const idx = selectedZIPsRef.current.indexOf(key);
                        if (idx !== -1) {
                            selectedZIPsRef.current.splice(idx, 1);
                            delete zipRegionAssignmentsRef.current[key];
                        }
                    }
                    hits++;
                }
            });
            currentZipRef.current = selectedZIPsRef.current.length ? selectedZIPsRef.current[selectedZIPsRef.current.length - 1].split('|')[0] : null;
            zipLayerRef.current.eachLayer(l => l.setStyle(zipLayerRef.current.options.style(l.feature)));
        }
        saveSelections();
        map.removeLayer(rectLayer);
        map.pm.disableDraw();
        map.dragging.enable();
        map.doubleClickZoom.enable();
        console.info(`Box-select picked ${hits} feature${hits !== 1 ? 's' : ''}`);
    }


    const showStateView = async (data) => {
        if (!mapRef.current) return;
        if (!data?.features) return;

        if (zipLayerRef.current) {
            mapRef.current.removeLayer(zipLayerRef.current);
            zipLayerRef.current = null;
        }

        if (geojsonRef.current) {
            mapRef.current.removeLayer(geojsonRef.current);
        }

        geojsonRef.current = L.geoJson(statesData, { style, onEachFeature }).addTo(mapRef.current);
        const zipStyleFunction = (feature) => createUnifiedZipStyle(feature, false);


        // Get states with custom ZIPs
        const statesWithCustomZips = new Set();
        Object.keys(zipRegionAssignmentsRef.current).forEach(key => {
            const [, stateFIPS] = key.split('|');
            statesWithCustomZips.add(stateFIPS);
        });

        // Filter ZIPs for states with custom assignments
        const allZipsForCustomStates = data?.features.filter(zipFeature => {
            return statesWithCustomZips.has(zipFeature.properties.STATEFP10);
        });

        // Exit if no custom ZIP assignments
        if (allZipsForCustomStates.length === 0) return;

        // Create styling function for State View(isZipView = false)
        const stateViewZipStyle = (feature) => createUnifiedZipStyle(feature, false);


        const zipClickHandler = (feature, layer) => {
            const zip = feature.properties.ZCTA5CE10;
            const stateFIPS = feature.properties.STATEFP10;
            layer.bindPopup(`ZIP Code: ${zip}`);

            layer.on('click', function (e) {
                const key = zip + '|' + stateFIPS;
                console.log('ZIP clicked in State View:', zip, 'Mode:', isSelect ? 'SELECT' : 'DESELECT',
                    'Assignment Mode:', zipAssignmentModeRef.current, 'Current region:', currentLegendRegionRef.current);

                if (isSelectRef.current) {
                    if (!currentLegendRegionRef.current || currentLegendRegionRef.current === 'none') {
                        // Select ZIP without region assignment
                        console.log(`Selected ZIP ${zip} without region assignment`);
                    } else {
                        if (zipAssignmentModeRef.current === 'individual') {
                            // Individual ZIP mode
                            if (!selectedZIPsRef.current.includes(key)) {
                                selectedZIPsRef.current.push(key);
                                console.log('Added ZIP to selection:', zip);
                            }
                            zipRegionAssignmentsRef.current[key] = currentLegendRegionRef.current;
                            console.log('Assigned ZIP', zip, 'to region', currentLegendRegionRef.current);
                        } else {
                            // State-wide ZIP mode
                            const stateZIPs = [];
                            zipLayerRef.current.eachLayer(zipLyr => {
                                const zipStateFIPS = zipLyr.feature.properties.STATEFP10;
                                if (String(zipStateFIPS) === String(stateFIPS)) {
                                    const zipCode = zipLyr.feature.properties.ZCTA5CE10;
                                    const zipKey = `${zipCode}|${zipStateFIPS}`;
                                    stateZIPs.push({ layer: zipLyr, key: zipKey });
                                }
                            });

                            // Assign region to all non-custom ZIPs in the state
                            stateZIPs.forEach(zipItem => {
                                // Skip if custom-assigned
                                if (zipRegionAssignmentsRef.current[zipItem.key]) return;

                                if (!selectedZIPsRef.current.includes(zipItem.key)) {
                                    selectedZIPsRef.current.push(zipItem.key);
                                }
                                zipRegionAssignmentsRef.current[zipItem.key] = currentLegendRegionRef.current;
                                console.log('Assigned ZIP', zipItem.key.split('|')[0], 'to region', currentLegendRegionRef.current);


                                const newStyle = zipStyleFunction(zipItem.layer.feature);
                                zipItem.layer.setStyle(newStyle);
                            });

                            console.log(`Assigned region to all non-custom ZIPs in state`);
                            saveSelections();
                            return; // Skip the rest of the function
                        }
                    }
                } else {
                    // Deselect mode - remove from selection and clear region assignment
                    const idx = selectedZIPsRef.current.indexOf(key);
                    if (idx !== -1) {
                        selectedZIPsRef.current.splice(idx, 1);
                        console.log('Removed ZIP from selection:', zip);
                    }
                    delete zipRegionAssignmentsRef.current[key];
                    console.log('Removed region assignment for ZIP:', zip);
                }

                currentZipRef.current = zip;

                console.log(zipLayerRef.current, "zipLayerRef.current")

                // Update ZIP styles immediately using the same function
                if (zipLayerRef.current) {
                    zipLayerRef.current.eachLayer(function (l) {
                        const newStyle = zipStyleFunction(l.feature);
                        l.setStyle(newStyle);
                    });
                }

                // Update state styles for transparency
                if (geojsonRef.current) {
                    geojsonRef.current.eachLayer(function (l) {
                        l.setStyle(style(l.feature));
                    });
                }

                console.log('Updated ZIP styles. Selected ZIPs:', selectedZIPsRef.current.length);
                saveSelections();
            });
        };

        // Draw all ZIPs for states with custom assignments
        zipLayerRef.current = L.geoJSON({ ...data, features: allZipsForCustomStates }, {
            style: zipStyleFunction,
            onEachFeature: zipClickHandler,
            interactive: true  // allow clicking to assign regions
        }).addTo(mapRef.current);
        zipLayerRef.current.bringToFront();

        console.log(`State View: Displaying ${allZipsForCustomStates.length} ZIPs for states with custom assignments`);

    }


    const showZIPView = () => {
        // --- Remove the state-view overlay so it can't block clicks ---
        const map = mapRef.current;
        const zipOverlayLayer = zipOverlayLayerRef.current;

        if (zipOverlayLayer) {
            if (map.hasLayer(zipOverlayLayer)) {
                map.removeLayer(zipOverlayLayer);
            }
            zipOverlayLayerRef.current = null;
        }

        if (geojsonRef.current) {
            mapRef.current.removeLayer(geojsonRef.current);
        }

        if (zipLayerRef.current) {
            mapRef.current.removeLayer(zipLayerRef.current);
            zipLayerRef.current = null;
        }
        currentZipRef.current = null;

        console.log(currentStateRef.current, "currentStateRef.current")
        // If we have selected ZIPs but no current state, use the first ZIP's state
        if (!currentStateRef.current && selectedZIPsRef.current.length > 0) {
            const firstZIPKey = selectedZIPsRef.current[0];
            const [zip, stateFIPS] = firstZIPKey.split('|');
            const stateFeature = statesData.features.find(f => f.id === stateFIPS);
            if (stateFeature) {
                currentStateRef.current = stateFeature.properties.name;
                console.log('Auto-selected state from ZIPs:', currentStateRef.current);
            }
        }

        if (!currentStateRef.current) {
            setIsStateView(true);
            toast.error('No state selected and no ZIPs to show. Please select a state first.');
            return;
        }

        // No state background in ZIP view - only show ZIPs
        const stateFeature = statesData.features.find(f => f.properties.name === currentStateRef.current);
        console.log('ZIP view - State lookup:', { currentState, stateFeature: stateFeature ? 'found' : 'not found' });

        if (!stateFeature) {
            alert('Could not find state data for: ' + currentStateRef.current);
            return;
        }

        const stateFIPS = stateFeature?.id;
        console.log('ZIP view - FIPS lookup:', { currentState, stateFIPS, stateFeatureId: stateFeature?.id });

        if (!stateFIPS) {
            alert('Could not find FIPS for selected state: ' + currentStateRef.current);
            console.log('Available state features:', statesData.features.map(f => ({ name: f.properties.name, id: f.id })));
            return;
        }

        // In ZIP view, show all ZIPs in the selected state so users can make custom assignments
        console.log('ZIP view: Showing all ZIPs in state for assignment:', currentStateRef.current);
        console.log('Looking for ZIPs with STATEFP10:', stateFIPS);
        console.log('Total ZIPs in data:', zipCodeData?.features.length);

        // Show all ZIPs in the current state
        const zipsToShow = zipCodeData?.features.filter(f => String(f.properties.STATEFP10) === String(stateFIPS));
        console.log('Found ZIPs to show:', zipsToShow.length);

        // Show some sample ZIPs to verify
        if (zipsToShow.length > 0) {
            console.log('Sample ZIPs found:', zipsToShow.slice(0, 5).map(f => f.properties.ZCTA5CE10));
        }

        const zipsInState = {
            ...zipCodeData,
            features: zipsToShow
        };

        if (!zipsInState.features.length) {
            alert('No ZIPs found for this state. Check FIPS and data.');
            console.log('Tried FIPS:', stateFIPS, 'Sample ZIP STATEFP10s:', zipCodeData?.features.slice(0, 10).map(f => f.properties.STATEFP10));
            console.log('Available state FIPS codes:', [...new Set(zipCodeData?.features.map(f => f.properties.STATEFP10))].sort());
            return;
        }

        console.log('ZIPs to display:', zipsInState.features.length);

        // Create styling function for ZIP View (isZipView = true)
        const zipViewZipStyle = (feature) => createUnifiedZipStyle(feature, true);

        zipLayerRef.current = L.geoJSON(zipsInState, {
            style: zipViewZipStyle,
            onEachFeature: (feature, layer) => {
                createUnifiedZipClickHandler(feature, layer, zipViewZipStyle);
            }
        }).addTo(mapRef.current);
        console.log(zipLayerRef.current.getBounds(), "zipLayerRef.current.getBounds()", zipLayerRef.current)
        if (zipLayerRef.current.getBounds().isValid()) mapRef.current.fitBounds(zipLayerRef.current.getBounds());
    }


    useEffect(() => {

        if (typeof window === 'undefined') return; // SSR safety

        const L = require('leaflet');
        require('@geoman-io/leaflet-geoman-free');

        if (!mapRef.current) {
            const map = L.map('map', {
                center: [37.8, -96],
                zoom: 4,
                zoomControl: false
            });

            L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: 'Population data &copy; <a href="http://census.gov/">US Census Bureau</a>'
            }).addTo(map);

            mapRef.current = map;
        }

        const mapInstance = mapRef.current;

        // Clear previous draw events
        if (mapInstance && typeof mapInstance.off === 'function') {

            // Add draw event
            mapInstance.on('pm:create', (e) => {
                const { shape, layer } = e;
                if (shape === 'Rectangle' && typeof handleBoxSelect === 'function') {
                    handleBoxSelect(layer);

                    // Reset state and interaction
                    mapRef.current.pm.disableDraw();
                    setIsBoxDrawing(false);
                    mapRef.current.dragging.enable();
                    mapRef.current.doubleClickZoom.enable();
                }
            });

            // Handle draw mode toggle based on state
            if (isBoxDrawing) {
                mapRef.current.pm.enableDraw('Rectangle', { finishOn: 'doubleClick' });
                mapRef.current.dragging.disable();
                mapRef.current.doubleClickZoom.disable();
            } else {
                mapRef.current.pm.disableDraw();
                mapRef.current.dragging.enable();
                mapRef.current.doubleClickZoom.enable();
                removeActiveButton('box')
            }
        }

    }, [isBoxDrawing]);

    const toggleState = (stateName) => {
        if (isSelectRef.current) {
            if (!selectedStatesRef.current.includes(stateName)) selectedStatesRef.current.push(stateName);
            if (currentLegendRegionRef.current) regionAssignmentsRef.current[stateName] = currentLegendRegionRef.current;
        } else {
            const idx = selectedStatesRef.current.indexOf(stateName);
            if (idx !== -1) selectedStatesRef.current.splice(idx, 1);
            delete regionAssignmentsRef.current[stateName];
        }
    }

    const toggleZIP = (zip, stateFIPS) => {
        const key = zip + '|' + stateFIPS;
        if (isSelectRef.current) {
            if (!selectedZIPsRef.current.includes(key)) selectedZIPsRef.current.push(key);
            zipRegionAssignmentsRef.current[key] = currentLegendRegionRef.current
                || zipRegionAssignmentsRef.current[key]
                || regionAssignmentsRef.current[currentStateRef.current]
                || null;
        } else {
            const idx = selectedZIPsRef.current.indexOf(key);
            if (idx !== -1) selectedZIPsRef.current.splice(idx, 1);
            delete zipRegionAssignmentsRef.current[key];
        }
    }


    // Helper normalizers
    const normalize = (v) => (v ?? '').toString().trim().toLowerCase();
    const normalizeColor = (c) => (c ?? '').toString().trim().toLowerCase();

    // call this when you want to update regionsArray in-place
    // function reconcileRegionIds(stateZipMap, getRegionsData) {
    //     // build lookup map from getRegionsData with multiple signature strengths
    //     const lookup = new Map();

    //     (getRegionsData || []).forEach(r => {
    //         const s = normalize(r.state);
    //         const rn = normalize(r.regionName || r.region_name || '');
    //         const col = normalizeColor(r.color || '');
    //         const id = r.regionId ?? r.region_id ?? r.id ?? r.id?.toString?.() ?? null;

    //         // set most-specific signature first (if not already)
    //         const k1 = `${s}|${rn}|${col}`;
    //         const k2 = `${s}|${rn}`;
    //         const k3 = `${s}|${col}`;
    //         const k4 = `${s}`;

    //         if (!lookup.has(k1)) lookup.set(k1, r);
    //         if (!lookup.has(k2)) lookup.set(k2, r);
    //         if (!lookup.has(k3)) lookup.set(k3, r);
    //         if (!lookup.has(k4)) lookup.set(k4, r);
    //     });

    //     // get array referencing original objects
    //     const regionsArray = Object.values(stateZipMap || {});

    //     regionsArray.forEach(item => {
    //         const s = normalize(item.state);
    //         const rn = normalize(item.regionName || item.region_name || '');
    //         const col = normalizeColor(item.color || '');

    //         const k1 = `${s}|${rn}|${col}`;
    //         const k2 = `${s}|${rn}`;
    //         const k3 = `${s}|${col}`;
    //         const k4 = `${s}`;

    //         const matched =
    //             lookup.get(k1) ||
    //             lookup.get(k2) ||
    //             lookup.get(k3) ||
    //             lookup.get(k4) ||
    //             null;

    //         if (matched) {
    //             // keep existing id if present in item, else set to matched's id
    //             if (item.regionId == null || item.regionId === '' || item.regionId === 0) {
    //                 // if item had no id, set to matched id (optional)
    //                 item.regionId = matched.regionId ?? matched.region_id ?? matched.id ?? item.regionId;
    //             } else {
    //                 // item already has some regionId — you can also override to matched id if desired:
    //                 // item.regionId = matched.regionId ?? matched.region_id ?? matched.id ?? item.regionId;
    //             }
    //         } else {
    //             // not found in getRegionsData -> set to zero
    //             item.regionId = 0;
    //         }
    //     });

    //     // return mutated array for convenience
    //     return regionsArray;
    // }


    const reconcileRegionIds = (stateZipMap, getRegionsData) => {
        // build lookup map from getRegionsData with multiple signature strengths
        const lookup = new Map();

        (getRegionsData || []).forEach(r => {
            const s = normalize(r.state);
            const rn = normalize(r.regionName || r.region_name || '');
            const col = normalizeColor(r.color || '');
            const id = r.regionId ?? r.region_id ?? r.id ?? r.id?.toString?.() ?? null;

            // set most-specific signature first (if not already)
            const k1 = `${s}|${rn}|${col}`;
            const k2 = `${s}|${rn}`;
            const k3 = `${s}|${col}`;
            const k4 = `${s}`;

            if (!lookup.has(k1)) lookup.set(k1, r);
            if (!lookup.has(k2)) lookup.set(k2, r);
            if (!lookup.has(k3)) lookup.set(k3, r);
            if (!lookup.has(k4)) lookup.set(k4, r);
        });

        // get array referencing original objects
        const regionsArray = Object.values(stateZipMap || {});

        regionsArray.forEach(item => {
            const s = normalize(item.state);
            const rn = normalize(item.regionName || item.region_name || '');
            const col = normalizeColor(item.color || '');

            const k1 = `${s}|${rn}|${col}`;
            const k2 = `${s}|${rn}`;
            const k3 = `${s}|${col}`;
            const k4 = `${s}`;

            const matched =
                lookup.get(k1) ||
                lookup.get(k2) ||
                lookup.get(k3) ||
                lookup.get(k4) ||
                null;

            if (matched) {
                // keep existing id if present in item, else set to matched's id
                if (item.regionId == null || item.regionId === '' || item.regionId === 0) {
                    item.regionId = matched.regionId ?? matched.region_id ?? matched.id ?? item.regionId;
                }
            } else {
                // not found in getRegionsData -> set to zero
                item.regionId = 0;
            }
        });

        // --- NEW GROUPING LOGIC ---
        const grouped = {};
        regionsArray.forEach(item => {
            const key = `${item.regionName}_${item.color}`;
            if (!grouped[key]) {
                grouped[key] = {
                    stateCount: 0,
                    regionId: item.regionId ?? 0,
                    regionName: item.regionName,
                    color: item.color,
                    data: []
                };
            }

            grouped[key].stateCount += 1;
            grouped[key].data.push({
                state: item.state,
                zipCode: [...new Set(item.zipCode)] // remove duplicate ZIPs
            });
        });

        return Object.values(grouped);
    }



    useEffect(() => {
        if (isSaved) exportSelectionsAsJSON(zipCodeData);
    }, [isSaved]);



    const exportSelectionsAsJSON = async (zipCodeData) => {
        setLoading(true)
        try {
            const features = zipCodeData?.features;
            const exportedZIPKeys = new Set();
            const stateZipMap = {};

            // 1. Add base state records
            selectedStatesRef.current.forEach(stateName => {
                const stateFeature = statesData.features.find(f => f.properties.name === stateName);
                if (!stateFeature) return;
                const stateFIPS = stateFeature.id;
                const stateRegion = regionAssignmentsRef.current[stateName] || stateFeature.properties.Region;

                let color = '';
                let regionName = '';
                let regionId = '';

                if (regions && stateRegion) {
                    const found = regions.find(r => r.key === stateRegion);
                    if (found) {
                        color = found.color || '';
                        regionName = editableRegionNames?.[stateRegion] || found.key;
                        regionId = found.id || '';
                    }
                }

                stateZipMap[stateName] = {
                    state: stateName,
                    zipCode: [],
                    regionName,
                    regionId,
                    color,
                    type: 'state'
                };
            });

            // 2. Add ZIPs for selected states
            selectedStatesRef.current.forEach(stateName => {
                const stateFeature = statesData.features.find(f => f.properties.name === stateName);
                if (!stateFeature) return;
                const stateFIPS = stateFeature.id;
                const stateRegion = regionAssignmentsRef.current[stateName] || stateFeature.properties.Region;
                features
                    .filter(f => String(f.properties.STATEFP10) === String(stateFIPS))
                    .forEach(f => {
                        const zip = f.properties.ZCTA5CE10;
                        const key = zip + '|' + stateFIPS;
                        const region = zipRegionAssignmentsRef.current[key] || stateRegion;
                        if (!region) return;
                        let color = '';
                        let regionName = '';
                        let regionId = '';

                        if (regions && region) {
                            const found = regions.find(r => r.key === region);
                            if (found) {
                                color = found.color || '';
                                regionName = editableRegionNames?.[region] || found.key;
                                regionId = found.id || '';
                            }
                        }

                        if (!stateZipMap[stateName]) {
                            stateZipMap[stateName] = {
                                state: stateName,
                                zipCode: [],
                                regionName,
                                regionId,
                                color,
                                type: zipRegionAssignmentsRef.current[key] ? 'custom_zip' : 'state'
                            };
                        }

                        stateZipMap[stateName].zipCode.push(zip);
                        console.log(stateZipMap[stateName].zipCode.push(zip))
                        stateZipMap[stateName].type = zipRegionAssignmentsRef.current[key] ? 'custom_zip' : 'state';
                        exportedZIPKeys.add(key);
                    });
            });

            // 3. Add custom ZIPs not part of selected states
            Object.keys(zipRegionAssignmentsRef.current).forEach(key => {
                if (exportedZIPKeys.has(key)) return;
                const [zip, stateFIPS] = key.split('|');
                const stateFeature = statesData.features.find(f => f.id === stateFIPS);
                if (!stateFeature) return;
                const stateName = stateFeature.properties.name;
                const region = zipRegionAssignmentsRef.current[key];

                let color = '';
                let regionName = '';
                let regionId = '';

                if (regions && region) {

                    const found = regions.find(r => r.key === region);
                    if (found) {
                        color = found.color || '';
                        regionName = editableRegionNames?.[region] || found.key;
                        regionId = found.id || '';
                    }
                }

                if (stateZipMap[stateName]) {
                    stateZipMap[stateName].zipCode.push(zip);
                } else {
                    stateZipMap[stateName] = {
                        state: stateName,
                        zipCode: [zip],
                        regionName,
                        regionId,
                        color,
                        type: 'custom_zip'
                    };
                }
                exportedZIPKeys.add(key);
            });
            console.log(stateZipMap, "stateZipMap")
            // Final JSON output
            // const jsonOutput = Object.values(stateZipMap);

            // console.log(jsonOutput, "jsonoutput")
            const regionsArray = Object.values(stateZipMap);
            // regionsArray.forEach(item => {
            //     item.regionId = 0;
            // });



            console.log(regionsArray, "updated regions");
            const updated = reconcileRegionIds(stateZipMap, getRegionsData);
            console.log(updated, 'updated regions after reconcile');

            // const transformRegions = (updated) => {
            //     const grouped = {};

            //     updated.forEach(item => {
            //         const key = `${item.regionName}_${item.color}`;

            //         if (!grouped[key]) {
            //             grouped[key] = {
            //                 stateCount: 0,
            //                 regionId: 0, // keep 0 as per requirement
            //                 regionName: item.regionName,
            //                 color: item.color,
            //                 data: []
            //             };
            //         }

            //         grouped[key].stateCount += 1;
            //         grouped[key].data.push({
            //             state: item.state,
            //             zipCode: [...new Set(item.zipCode)] // remove duplicate ZIP codes
            //         });
            //     });

            //     return Object.values(grouped);
            // };

            // // Example usage
            // const result = transformRegions(updated);
            // console.log(result);

            // console.log(result, "transformedtransformedtransformedtransformed");

            // const res = await mapRegions.saveMapRegions(updated)
            // if (res.messageCode === 200 && res.messageType === 'success') {
            //     removeActiveButton('save')
            // }


            if (updated.length > 0) {
                const res = await mapRegions.saveMapRegions(updated)
                if (res.messageCode === 200 && res.messageType === 'success') {
                    // currentStateRef.current = null;
                    // currentZipRef.current = null;
                    // selectedZIPsRef.current = [];
                    // geojsonRef.current = null;
                    // zipLayerRef.current = null;
                    // selectedStatesRef.current = [];
                    // regionAssignmentsRef.current = {};
                    // zipRegionAssignmentsRef.current = {};
                    // zipAssignmentModeRef.current = 'individual';
                    // regionsRef.current = [];
                    // editableRegionNamesRef.current = {};
                    // renderSidebarLegendRef.current = () => { };
                    // updateAllStylesRef.current = () => { };
                    // saveRegionsRef.current = () => { };
                    // zipOverlayLayerRef.current = null;
                    // currentLegendRegionRef.current = null;
                    setLoading(false)
                    removeActiveButton('save')

                    if (isStateView) {
                        showStateView()
                    } else {
                        showZIPView()
                    }
                }
                setIsSaved(!isSaved)
            } else {
                alert()
                setLoading(false)
                removeActiveButton('save')
            }
        } catch (err) {
            setLoading(false)
            console.error('Export failed: ' + err);
        }
    };

    useEffect(() => {
        if (isStateView) {
            showStateView(zipCodeData);
        } else {
            showZIPView(zipCodeData);
        }
    }, [isStateView])



    useEffect(() => {
        if (isSelectRef.current) {
            if (zipLayerRef.current) {
                zipLayerRef.current.eachLayer(l => {
                    const newStyle = zipLayerRef.current.options.style(l.feature)
                    l.setStyle(newStyle)
                })
            }
        }
    }, [isSelect])


    const data = [
        {
            "state": "Colorado",
            "zipCode": [],
            "regionName": "New Region",
            "regionId": "1",
            "color": "#FF0000",
            "type": ""
        },
        {
            "state": "Wyoming",
            "zipCode": [],
            "regionName": "New Region",
            "regionId": "1",
            "color": "#FF0000",
            "type": ""
        },
        {
            "state": "Nebraska",
            "zipCode": [],
            "regionName": "Blue Region",
            "regionId": "2",
            "color": "#06bbe0",
            "type": "state"
        },
        {
            "state": "Colorado",
            "zipCode": ["80023", "80021", "81242"],
            "regionName": "New Region",
            "regionId": "1",
            "color": "#FF0000",
            "type": "zip"
        }
    ]


    const loadSelectionsFromJSON = async (dataArray) => {
        try {
            if (!Array.isArray(dataArray)) {
                alert("Invalid JSON data. Expected an array.");
                return;
            }

            regions.length = 0;
            Object.keys(editableRegionNames).forEach(key => delete editableRegionNames[key]);
            selectedStatesRef.current = [];
            selectedZIPsRef.current = [];
            regionAssignmentsRef.current = {};
            zipRegionAssignmentsRef.current = {};

            const uniqueRegions = {};
            dataArray.forEach(item => {
                const { regionId, regionName, color } = item;
                if (!uniqueRegions[regionId]) {
                    uniqueRegions[regionId] = {
                        key: "region_" + regionId,
                        id: regionId,
                        name: regionName,
                        color: /^#[0-9A-Fa-f]{6}$/i.test(color) ? color : "#888888"
                    };
                }
            });

            Object.values(uniqueRegions).forEach(r => {
                regions.push({
                    key: r.key,
                    id: r.id,
                    color: r.color
                });
                editableRegionNames[r.key] = r.name;
            });

            dataArray.forEach(item => {
                const { state, zipCode, regionId, type } = item;
                const regionKey = uniqueRegions[regionId]?.key;
                if (!regionKey) return;

                if (Array.isArray(zipCode) && zipCode.length > 0) {
                    const stateFeature = statesData.features.find(f => f.properties.name === state);
                    const stateFIPS = stateFeature ? stateFeature.id : "";
                    if (stateFIPS) {
                        zipCode.forEach(zip => {
                            const key = zip + "|" + stateFIPS;
                            if (!selectedZIPsRef.current.includes(key)) {
                                selectedZIPsRef.current.push(key);
                                zipRegionAssignmentsRef.current[key] = regionKey;
                            }
                        });
                    }
                }

                if ((type === "state" && state) || (Array.isArray(zipCode) && zipCode.length === 0)) {
                    if (!selectedStatesRef.current.includes(state)) {
                        selectedStatesRef.current.push(state);
                        regionAssignmentsRef.current[state] = regionKey;
                    }
                }
            });

            renderSidebarLegend();
            showStateView();

            setTimeout(() => {
                if (mapRef.current) mapRef.current.invalidateSize();
                if (zipOverlayLayerRef.current) {
                    zipOverlayLayerRef.current.bringToFront();
                }
                // alert(`JSON loaded successfully!\nRegions: ${regions.length}\nStates: ${selectedStatesRef.current.length}\nZIPs: ${selectedZIPsRef.current.length}`);
            }, 500);


        } catch (error) {
            console.error("Error loading JSON:", error);
            alert("Error loading JSON: " + error.message);
        }
    }


    const isDataLoadedRef = useRef(false);
    useEffect(() => {
        if (!mapRef.current) return;
        if (getRegionsData.length > 0 && !isDataLoadedRef.current) {
            isDataLoadedRef.current = true;
            loadSelectionsFromJSON(getRegionsData);
        } else if (getRegionsData.length === 0) {
            setTimeout(renderSidebarLegend, 0);
        }
    }, [getRegionsData]);



    console.log(isExport, "isExportisExportisExport")
    useEffect(() => {
        if (isExport) exportSelectionsAsCSV();
    }, [isExport]);


    const exportSelectionsAsCSV = () => {
        setLoading(true)
        try {
            const rows = [];
            const features = zipCodeData.features;
            const exportedZIPKeys = new Set();

            console.log(selectedStatesRef.current, "selectedStatesRef.current")

            selectedStatesRef.current.forEach(stateName => {
                const stateFeature = statesData.features.find(f => f.properties.name === stateName);
                if (!stateFeature) return;
                const stateFIPS = stateFeature.id;
                const stateRegion = regionAssignmentsRef.current[stateName] || stateFeature.properties.Region;
                let color = '';
                let regionName = '';
                let regionId = '';
                if (regions && stateRegion) {
                    const found = regions.find(r => r.key === stateRegion);
                    if (found) {
                        color = found.color || '';
                        regionName = editableRegionNamesRef.current[stateRegion] || found.key;
                        regionId = found.id || '';
                    }
                }
                rows.push({
                    state: stateName,
                    zip: '',
                    region_name: regionName,
                    region_id: regionId,
                    color,
                    type: 'state'
                });
            });

            // For each selected state, export all ZIPs in that state
            selectedStatesRef.current.forEach(stateName => {
                const stateFeature = statesData.features.find(f => f.properties.name === stateName);
                if (!stateFeature) return;
                const stateFIPS = stateFeature.id;
                const stateRegion = regionAssignmentsRef.current[stateName] || stateFeature.properties.Region;
                features
                    .filter(f => String(f.properties.STATEFP10) === String(stateFIPS))
                    .forEach(f => {
                        const zip = f.properties.ZCTA5CE10;
                        const key = zip + '|' + String(stateFIPS);
                        let region = zipRegionAssignmentsRef.current[key] || stateRegion;
                        if (!region) return;
                        let color = '';
                        let regionName = '';
                        let regionId = '';
                        if (regions && region) {
                            const found = regions.find(r => r.key === region);
                            if (found) {
                                color = found.color || '';
                                regionName = editableRegionNamesRef.current[region] || found.key;
                                regionId = found.id || '';
                            }
                        }
                        rows.push({
                            state: stateName,
                            zip,
                            region_name: regionName,
                            region_id: regionId,
                            color,
                            type: zipRegionAssignmentsRef.current[key] ? 'custom_zip' : 'state'
                        });
                        exportedZIPKeys.add(key);
                    });
            });

            // Export custom ZIPs not in selected states
            Object.keys(zipRegionAssignmentsRef.current).forEach(key => {
                if (exportedZIPKeys.has(key)) return;
                const [zip, stateFIPS] = key.split('|');
                const stateFeature = statesData.features.find(f => f.id === stateFIPS);
                if (!stateFeature) return;
                const stateName = stateFeature.properties.name;
                const region = zipRegionAssignmentsRef.current[key];
                let color = '';
                let regionName = '';
                let regionId = '';
                if (regions && region) {
                    const found = regions.find(r => r.key === region);
                    if (found) {
                        color = found.color || '';
                        regionName = editableRegionNamesRef.current[region] || found.key;
                        regionId = found.id || '';
                    }
                }
                rows.push({
                    state: stateName,
                    zip,
                    region_name: regionName,
                    region_id: regionId,
                    color,
                    type: 'custom_zip'
                });
                exportedZIPKeys.add(key);
            });


            // Convert to CSV
            let csv = 'state,zip,region_name,region_id,color,type\n';
            rows.forEach(row => {
                csv += `${row.state},${row.zip},${row.region_name},${row.region_id},${row.color},${row.type}\n`;
            });

            // Download
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'region_state_zip.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setIsExport(!isExport)
            removeActiveButton('export')
        }
        catch (err) {
            console.error('Export failed: ' + err);
        } finally {
            setLoading(false)
        }
    }



    return (
        <>
            <div id="map" style={{ height: '80vh', width: '100%' }} />
            <div
                id="sidebar-legend"
                style={{
                    position: 'absolute',
                    right: 32,
                    bottom: 32,
                    minWidth: 260,
                    maxWidth: 340,
                    background: '#fff',
                    border: '1.5px solid #d1d5db',
                    borderRadius: 10,
                    boxShadow: '0 4px 24px rgba(1,48,71,0.13)',
                    fontFamily: 'Segoe UI, Arial, Helvetica, sans-serif',
                    zIndex: 10010,
                }}
            >
                <div
                    id="sidebar-legend-header"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '12px 18px 8px 18px',
                        borderBottom: '1px solid #e0e0e0',
                    }}
                >
                    <span className="legend-icon" style={{ color: '#4171c7' }}>
                        <Icon icon="mdi:layers" />
                    </span>
                    <span
                        className="legend-title"
                        style={{
                            fontWeight: 700,
                            flex: 1,
                            color: '#1a2636',
                        }}
                    >
                        National Account Regions
                    </span>
                    <button
                        id="sidebar-add-region-btn"
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#4171c7',
                        }}
                        onClick={addRegion}
                    >
                        <Icon icon="mdi:plus" />
                    </button>
                </div>
                <div
                    id="sidebar-legend-content"
                    style={{
                        padding: '10px 18px 12px 18px',
                        maxHeight: 320,
                        overflowY: 'auto',
                    }}
                >
                </div>
            </div>
        </>
    )
}

export default LeafletMap
