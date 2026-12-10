import {
  subcities as subcitiesArr,
  plotGrades,
  landUseRightValues,
  areaRanges,
  specialRoads,
} from "./locationData.js";

const subcityEl = document.querySelector("#subcity");
const woredaEl = document.querySelector("#woreda");
const distanceEl = document.querySelector("#distance");
const areaEl = document.querySelector("#area");
const lValueEl = document.querySelector("#lValue");
const gradeEl = document.querySelector("#grade");
const specialEl = document.querySelector("#special");
const inputs = document.querySelector("input");
const dropEl = document.querySelector("#drop");
const valuePerSquareMeterEl = document.querySelector("#valuePerSquareMeter");
const resetBtn = document.querySelector("#reset");

// --------------------------------------------------
// SUBCITY DROPDOWN
// --------------------------------------------------
const defaultParam = {
  subcity: "Addis Ketema",
  woreda: 1,
  specialRoad: "",
  distance: 0,
  area: 0,
  drop: 0,
};
const customSelects = document.querySelectorAll(".custom-select");

customSelects.forEach((customSelect) => {
  const selectId = customSelect.dataset.select;

  const select = document.getElementById(selectId);

  const selectBox = customSelect.querySelector(".select-box");

  const menu = customSelect.querySelector(".select-menu");

  const optionsContainer = customSelect.querySelector(".options");

  const selectedText = customSelect.querySelector(".selected-text");

  const search = customSelect.querySelector(".select-search");

  /*
   * --------------------------------------------
   * OPEN / CLOSE
   * --------------------------------------------
   */

  selectBox.addEventListener("click", () => {
    /*
     * Close other dropdowns
     */

    customSelects.forEach((other) => {
      if (other !== customSelect) {
        other.classList.remove("open");
      }
    });

    customSelect.classList.toggle("open");

    if (customSelect.classList.contains("open")) {
      search.focus();
    }
  });

  /*
   * --------------------------------------------
   * CREATE OPTIONS
   * --------------------------------------------
   */

  function createOptions() {
    optionsContainer.innerHTML = "";

    Array.from(select.options).forEach((option) => {
      /*
       * Ignore empty placeholder
       */

      if (!option.value) {
        return;
      }

      const item = document.createElement("div");

      item.className = "custom-option";

      item.dataset.value = option.value;

      item.textContent = option.textContent;

      /*
       * Selected item
       */

      if (option.selected) {
        item.classList.add("selected");
      }

      /*
       * Click option
       */

      item.addEventListener("click", () => {
        /*
         * Set original select
         */

        select.value = option.value;

        /*
         * Tell newLocation.js that
         * the select changed.
         */

        select.dispatchEvent(
          new Event("change", {
            bubbles: true,
          }),
        );

        /*
         * Update displayed value
         */

        selectedText.textContent = option.textContent;

        /*
         * Update selected styling
         */

        optionsContainer.querySelectorAll(".custom-option").forEach((opt) => {
          opt.classList.remove("selected");
        });

        item.classList.add("selected");

        /*
         * Close menu
         */

        customSelect.classList.remove("open");

        /*
         * Clear search
         */

        search.value = "";

        filterOptions();
      });

      optionsContainer.appendChild(item);
    });

    /*
     * Update displayed selected value
     */

    updateSelectedText();
  }

  /*
   * --------------------------------------------
   * UPDATE SELECTED TEXT
   * --------------------------------------------
   */

  function updateSelectedText() {
    const selected = select.options[select.selectedIndex];

    if (selected && selected.value) {
      selectedText.textContent = selected.textContent;

      customSelect.classList.add("has-value");
    } else {
      selectedText.textContent =
        selectId === "subcity"
          ? "Select Subcity"
          : selectId === "woreda"
            ? "Select Woreda"
            : "Select Special Road";

      customSelect.classList.remove("has-value");
    }
  }

  /*
   * --------------------------------------------
   * SEARCH
   * --------------------------------------------
   */

  function filterOptions() {
    const searchValue = search.value.toLowerCase().trim();

    const options = optionsContainer.querySelectorAll(".custom-option");

    options.forEach((option) => {
      const text = option.textContent.toLowerCase();

      if (text.includes(searchValue)) {
        option.style.display = "flex";
      } else {
        option.style.display = "none";
      }
    });
  }

  search.addEventListener("input", filterOptions);

  /*
   * --------------------------------------------
   * WATCH ORIGINAL SELECT
   * --------------------------------------------
   *
   * Your newLocation.js dynamically adds
   * options to the selects.
   *
   * MutationObserver detects those changes
   * and rebuilds our custom dropdown.
   */

  const observer = new MutationObserver(() => {
    createOptions();
  });

  observer.observe(select, {
    childList: true,
    subtree: true,
  });

  /*
   * Initial creation
   */

  createOptions();
});

/*
 * ============================================
 * CLOSE DROPDOWN WHEN CLICKING OUTSIDE
 * ============================================
 */

document.addEventListener("click", (event) => {
  customSelects.forEach((customSelect) => {
    if (!customSelect.contains(event.target)) {
      customSelect.classList.remove("open");
    }
  });
});

const html = subcitiesArr
  .map((subcity) => {
    return `
      <option value="${subcity.name}">
        ${subcity.name}
      </option>
    `;
  })
  .join("");

subcityEl.innerHTML = html;

// --------------------------------------------------
// RENDER WOREDA
// --------------------------------------------------

function renderWoreda(subcity) {
  const subcityData = subcitiesArr.find(
    (item) => item.name.toLowerCase() === subcity.toLowerCase(),
  );

  if (!subcityData) {
    return "";
  }

  return subcityData.woredas
    .map((woreda) => {
      return `
        <option value="${woreda}">
          ${woreda}
        </option>
      `;
    })
    .join("");
}

// --------------------------------------------------
// SPECIAL ROAD INDEX
// --------------------------------------------------

function specialRoadIndex(roadName) {
  if (!roadName) {
    return -1;
  }

  return specialRoads.findIndex((specialRoad) =>
    specialRoad.name.some(
      (name) => name.toLowerCase().trim() === roadName.toLowerCase().trim(),
    ),
  );
}

// --------------------------------------------------
// NORMAL DISTANCE INDEX
// --------------------------------------------------

function plotGradeIndex(distance) {
  if (typeof distance !== "number" || Number.isNaN(distance) || distance < 0) {
    return `You entered ${distance}, please insert a positive number`;
  }

  if (distance <= 100) {
    return 0;
  }

  if (distance <= 250) {
    return 1;
  }

  if (distance <= 600) {
    return 2;
  }

  return 3;
}

// --------------------------------------------------
// SPECIAL ROAD DISTANCE INDEX
// --------------------------------------------------

function specialRoadPlotGradeIndexFinder(specialRoad, distance) {
  if (!specialRoad) {
    return;
  }

  const specialRIndex = specialRoadIndex(specialRoad);

  if (specialRIndex === -1) {
    return;
  }

  // Special rule 1
  if (distance === 0) {
    return 0;
  }

  // Special rule 2
  if (distance <= 100) {
    return 1;
  }

  // Special rule 3
  // ONLY special-road group 0 uses
  // 101–250 as index 2
  if (distance <= 250 && specialRIndex === 0) {
    return 2;
  }

  // Otherwise use NORMAL distance logic
  return undefined;
}

// --------------------------------------------------
// FIND PLOT GRADE
// --------------------------------------------------

function plotGradeFinder(subcity, woreda, distance, special) {
  // Normal distance index
  const distanceIndex = plotGradeIndex(distance);

  if (typeof distanceIndex === "string") {
    return distanceIndex;
  }

  // ------------------------------------------------
  // FIND SUBCITY
  // ------------------------------------------------

  const subcityData = subcitiesArr.find(
    (item) => item.name.toLowerCase() === subcity.toLowerCase(),
  );

  if (!subcityData) {
    return "Subcity not found";
  }

  // ------------------------------------------------
  // FIND WOREDA
  // ------------------------------------------------

  const woredaIndex = subcityData.woredas.indexOf(woreda);

  if (woredaIndex === -1) {
    return "Woreda not found";
  }

  let gradeIndex;

  // =================================================
  // SPECIAL ROAD
  // =================================================

  if (special) {
    // Find the special-road GROUP
    const specialRIndex = specialRoadIndex(special);

    if (specialRIndex === -1) {
      return "Special road not found";
    }

    // Get the starting grade of this special-road group
    const startGrade = specialRoads[specialRIndex].startGrades;

    // Check whether special distance rule applies
    const specialDistanceIndex = specialRoadPlotGradeIndexFinder(
      special,
      distance,
    );

    // ------------------------------------------------
    // SPECIAL DISTANCE RULE
    // ------------------------------------------------

    if (specialDistanceIndex !== undefined) {
      gradeIndex = startGrade + specialDistanceIndex;
    }

    // ------------------------------------------------
    // NORMAL DISTANCE RULE
    // ------------------------------------------------
    else {
      gradeIndex = startGrade + distanceIndex;
    }
  }

  // =================================================
  // NORMAL ROAD
  // =================================================
  else {
    const startGrade = subcityData.startGrades[woredaIndex];

    gradeIndex = startGrade + distanceIndex;
  }

  // =================================================
  // CHECK PLOT GRADE
  // =================================================

  if (gradeIndex < 0 || gradeIndex >= plotGrades.length) {
    return "Plot grade not available";
  }

  return plotGrades[gradeIndex];
}

// --------------------------------------------------
// FIND AREA INDEX
// --------------------------------------------------

function findIndex(arr, val) {
  if (val < arr[0]) {
    return -1;
  }

  for (let i = 0; i < arr.length; i++) {
    if (val < arr[i + 1]) {
      return i;
    }
  }

  return arr.length - 1;
}

// --------------------------------------------------
// CALCULATE LAND USE RIGHT VALUE
// --------------------------------------------------

function calculateLandUseValue(rates, area) {
  if (typeof area !== "number" || Number.isNaN(area) || area <= 0) {
    return 0;
  }

  let total = 0;

  /*
    areaRanges contains the UPPER LIMIT
    of each area band.

    rate[0] → 0–500
    rate[1] → 501–1000
    rate[2] → 1001–1500
    ...
  */

  for (let i = 0; i < rates.length; i++) {
    const lowerLimit = i === 0 ? 0 : areaRanges[i - 1];

    const upperLimit = areaRanges[i];

    if (area <= lowerLimit) {
      break;
    }

    const applicableArea = Math.min(area, upperLimit) - lowerLimit;

    if (applicableArea > 0) {
      total += applicableArea * rates[i];
    }

    if (area <= upperLimit) {
      break;
    }
  }

  return total;
}

// --------------------------------------------------
// LOCATION VALUE CALCULATOR
// --------------------------------------------------

function locationValueCalculator(
  subcity,
  woreda,
  distance,
  area,
  drop,
  special,
) {
  // Find plot grade
  const plotGrade = plotGradeFinder(subcity, woreda, distance, special);

  console.log("Plot Grade:", plotGrade);

  // If plotGradeFinder returned an error
  if (typeof plotGrade !== "string" || !plotGrade) {
    return 0;
  }

  // ------------------------------------------------
  // FIND PLOT GRADE IN VALUE TABLE
  // ------------------------------------------------

  const plotGradeIndex = landUseRightValues.findIndex(
    (item) => item.plotGrade === plotGrade,
  );

  if (plotGradeIndex === -1) {
    return "Plot grade not found";
  }

  // ------------------------------------------------
  // APPLY DROP
  // ------------------------------------------------

  const finalIndex = plotGradeIndex + drop;

  if (finalIndex < 0 || finalIndex >= landUseRightValues.length) {
    return "Invalid drop value";
  }

  const rates = landUseRightValues[finalIndex].landUseRightValue;

  // ------------------------------------------------
  // CALCULATE PROGRESSIVE AREA VALUE
  // ------------------------------------------------

  return calculateLandUseValue(rates, area);
}

// --------------------------------------------------
// MAIN LOCATION VALUE FUNCTION
// --------------------------------------------------

function locationValue() {
  const subcity = subcityEl.value;

  const woreda = Number(woredaEl.value);

  const distance = Number(distanceEl.value);

  const area = Number(areaEl.value);

  const drop = Number(dropEl.value);

  const special = specialEl.value;

  // ------------------------------------------------
  // CALCULATE VALUE
  // ------------------------------------------------

  const calculatedValue = locationValueCalculator(
    subcity,
    woreda,
    distance,
    area,
    drop,
    special,
  );

  console.log("Calculated Value:", calculatedValue);

  // ------------------------------------------------
  // DISPLAY LOCATION VALUE
  // ------------------------------------------------

  if (typeof calculatedValue === "number" && !Number.isNaN(calculatedValue)) {
    lValueEl.textContent = calculatedValue.toLocaleString("en-US", {
      maximumFractionDigits: 2,
    });

    // ------------------------------------------------
    // VALUE PER SQUARE METER
    // ------------------------------------------------

    if (area > 0) {
      valuePerSquareMeterEl.textContent = (
        calculatedValue / area
      ).toLocaleString("en-US", {
        maximumFractionDigits: 2,
      });
    } else {
      valuePerSquareMeterEl.textContent = "";
    }
  } else {
    lValueEl.textContent = calculatedValue;

    valuePerSquareMeterEl.textContent = "";
  }

  // ------------------------------------------------
  // DISPLAY PLOT GRADE
  // ------------------------------------------------

  gradeEl.textContent = plotGradeFinder(subcity, woreda, distance, special);
}

// --------------------------------------------------
// EVENT LISTENERS
// --------------------------------------------------

distanceEl.addEventListener("input", locationValue);

areaEl.addEventListener("input", locationValue);

dropEl.addEventListener("input", locationValue);

woredaEl.addEventListener("change", locationValue);

// --------------------------------------------------
// SUBCITY CHANGE
// --------------------------------------------------

subcityEl.addEventListener("change", (event) => {
  const selectedSubcity = event.target.value;

  woredaEl.innerHTML = renderWoreda(selectedSubcity);

  locationValue();
});

// --------------------------------------------------
// CALCULATE BUTTON
// --------------------------------------------------

// calculateBtn.addEventListener("click", locationValue);

// --------------------------------------------------
// SPECIAL ROAD DROPDOWN
// --------------------------------------------------

const specialHtml = specialRoads
  .map((special) => {
    return special.name
      .map((road) => {
        return `
            <option value="${road}">
              ${road}
            </option>
          `;
      })
      .join("");
  })
  .join("");

specialEl.innerHTML = `
  <option value="">
    Normal Road
  </option>

  ${specialHtml}
`;

// --------------------------------------------------
// SPECIAL ROAD CHANGE
// --------------------------------------------------

specialEl.addEventListener("change", locationValue);

// --------------------------------------------------
// INITIALIZE WOREDA
// --------------------------------------------------

woredaEl.innerHTML = renderWoreda(subcityEl.value);
// inputs.forEach((input) => {
//   input.addEventListener("click", function () {
//     this.select();
//   });
// });
document.addEventListener("click", (e) => {
  if (e.target.matches("input")) {
    e.target.select();
  }
});

resetBtn.addEventListener("click", () => {
  const { subcity, woreda, specialRoad, distance, area, drop } = defaultParam;

  const matchedSubcity =
    subcitiesArr.find(
      (item) =>
        subcity &&
        item.name.trim().toLowerCase() === String(subcity).trim().toLowerCase(),
    )?.name ??
    subcitiesArr[0]?.name ??
    "";

  subcityEl.value = matchedSubcity;
  woredaEl.innerHTML = renderWoreda(matchedSubcity);

  const woredaOption = Array.from(woredaEl.options).find(
    (opt) =>
      opt.value.trim().toLowerCase() === String(woreda).trim().toLowerCase(),
  );
  if (woredaOption) {
    woredaEl.value = woredaOption.value;
  }

  const specialOption = Array.from(specialEl.options).find(
    (opt) =>
      specialRoad &&
      opt.value.trim().toLowerCase() ===
        String(specialRoad).trim().toLowerCase(),
  );
  specialEl.value = specialOption ? specialOption.value : "";

  distanceEl.value = distance;
  areaEl.value = area;
  dropEl.value = drop;

  // Refresh custom dropdown labels/highlights if present
  document.querySelectorAll(".custom-select").forEach((customSelect) => {
    const nativeSelect = document.getElementById(customSelect.dataset.select);
    const selectedText = customSelect.querySelector(".selected-text");
    if (!nativeSelect || !selectedText) return;

    const currentOpt = nativeSelect.options[nativeSelect.selectedIndex];
    if (currentOpt && currentOpt.value) {
      selectedText.textContent = currentOpt.textContent.trim();
      customSelect.classList.add("has-value");
    } else {
      selectedText.textContent =
        customSelect.dataset.select === "subcity"
          ? "Select Subcity"
          : customSelect.dataset.select === "woreda"
            ? "Select Woreda"
            : "Select Special Road";
      customSelect.classList.remove("has-value");
    }

    customSelect.querySelectorAll(".custom-option").forEach((optEl) => {
      optEl.classList.toggle(
        "selected",
        nativeSelect.value !== "" && optEl.dataset.value === nativeSelect.value,
      );
    });
  });

  locationValue();
});
