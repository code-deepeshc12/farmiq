const form = document.getElementById("crop-plan-form");
const list = document.querySelector("[data-crop-list]");
const searchInput = document.getElementById("crop-search");
const statusFilter = document.getElementById("crop-status-filter");
const countElement = document.querySelector("[data-plan-count]");
const messageElement = document.querySelector("[data-planner-status]");
let cropPlans = [];

const statusLabels = {
  planned: "Planned",
  planted: "Planted",
  growing: "Growing",
  harvested: "Harvested",
  failed: "Needs attention",
};

const statusStyles = {
  planned: "bg-[#f5f0df] text-[#846a2e]",
  planted: "bg-[#e9f1e4] text-[#54754c]",
  growing: "bg-[#e5f1ea] text-[#376d4b]",
  harvested: "bg-[#f8eddb] text-[#91662e]",
  failed: "bg-[#f8e9e4] text-[#9c4e3b]",
};

const areaLabels = {
  acre: "acres",
  hectare: "hectares",
  ropani: "ropani",
  bigha: "bigha",
  sqft: "sq ft",
};

function setPlannerMessage(message, state = "info") {
  if (!messageElement) return;
  messageElement.textContent = message;
  messageElement.dataset.state = state;
  messageElement.hidden = !message;
}

function readLocalPlans() {
  const savedPlans = localStorage.getItem("farmiqCrops");
  if (!savedPlans) return [];

  const parsedPlans = JSON.parse(savedPlans);
  if (!Array.isArray(parsedPlans)) {
    throw new Error("Saved crop plans are not in a readable format.");
  }
  return parsedPlans;
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Not set";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatArea(value, unit) {
  const area = Number(value);
  if (!Number.isFinite(area) || area <= 0) return "Area not set";
  const formattedArea = new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 2,
  }).format(area);
  return `${formattedArea} ${areaLabels[unit] || unit || "acres"}`;
}

function renderEmptyState(title, message) {
  const emptyState = document.createElement("div");
  emptyState.className = "col-span-full grid justify-items-center rounded-2xl border border-dashed border-[#dce5d8] bg-white/70 px-5 py-[38px] text-center";
  emptyState.append(
    createTextElement("span", "grid size-[38px] place-items-center rounded-[13px] border border-[#e1eadc] bg-[#f0f5ec] text-[22px] leading-none text-[#50724d]", "＋"),
    createTextElement("h3", "mb-[5px] mt-[13px] text-sm font-extrabold text-[#334639]", title),
    createTextElement("p", "m-0 max-w-[390px] text-[10px] leading-[1.6] text-[#7f897f]", message)
  );
  list.append(emptyState);
}

function renderCropCard(crop) {
  const normalizedStatus = Object.hasOwn(statusLabels, crop.status) ? crop.status : "planned";
  const article = document.createElement("article");
  article.className = "planner-crop-card min-w-0 rounded-2xl border border-[#e5eae2] bg-white p-[19px] shadow-[0_8px_22px_rgba(27,55,37,0.045)] max-sm:p-4";

  const header = document.createElement("div");
  header.className = "flex items-center justify-between gap-2.5";
  header.append(
    createTextElement("span", "text-[9px] font-extrabold uppercase tracking-[.1em] text-[#889387]", "Crop plan"),
    createTextElement(
      "span",
      `inline-flex items-center rounded-full px-2 py-[5px] text-[9px] font-extrabold ${statusStyles[normalizedStatus]}`,
      statusLabels[normalizedStatus]
    )
  );

  article.append(
    header,
    createTextElement("h3", "mt-3 mb-[3px] [overflow-wrap:anywhere] text-lg font-extrabold tracking-[-.03em] text-[#263a2c]", crop.name || "Untitled crop"),
    createTextElement("p", "m-0 text-[10px] text-[#7f897f]", crop.variety || "Variety not specified")
  );

  const details = document.createElement("dl");
  details.className = "mt-[17px] grid grid-cols-3 gap-[10px] border-t border-[#edf0eb] pt-[14px] max-sm:gap-[7px]";
  [
    ["Growing area", formatArea(crop.area, crop.areaUnit)],
    ["Planting date", formatDate(crop.plantingDate)],
    ["Expected harvest", formatDate(crop.expectedHarvestDate)],
  ].forEach(([label, value]) => {
    const item = document.createElement("div");
    item.className = "min-w-0";
    item.append(
      createTextElement("dt", "mb-[5px] text-[8px] font-bold uppercase tracking-[.06em] text-[#929b91] max-sm:text-[7px]", label),
      createTextElement("dd", "m-0 [overflow-wrap:anywhere] text-[10px] font-bold leading-[1.4] text-[#47574a] max-sm:text-[9px]", value)
    );
    details.append(item);
  });
  article.append(details);

  if (crop.notes) {
    article.append(createTextElement("p", "mt-[13px] mb-0 whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg bg-[#f7f9f5] px-[11px] py-[10px] text-[10px] leading-[1.6] text-[#68756a]", crop.notes));
  }
  return article;
}

function render() {
  if (!list) return;
  list.replaceChildren();

  const query = searchInput?.value.trim().toLocaleLowerCase() || "";
  const selectedStatus = statusFilter?.value || "all";
  const visiblePlans = cropPlans.filter((crop) => {
    const matchesSearch = `${crop.name || ""} ${crop.variety || ""}`
      .toLocaleLowerCase()
      .includes(query);
    const matchesStatus = selectedStatus === "all" || crop.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  if (countElement) {
    countElement.textContent = selectedStatus === "all" && !query
      ? `${cropPlans.length} ${cropPlans.length === 1 ? "plan" : "plans"}`
      : `${visiblePlans.length} of ${cropPlans.length} plans`;
  }

  if (cropPlans.length === 0) {
    renderEmptyState("Your growing season starts here", "Add your first crop to keep its area, dates, and progress organized.");
    return;
  }
  if (visiblePlans.length === 0) {
    renderEmptyState("No matching crop plans", "Try another crop name or choose a different status filter.");
    return;
  }

  visiblePlans.forEach((crop) => list.append(renderCropCard(crop)));
}

async function loadCrops() {
  try {
    const result = await window.Farmiq.api("/api/crops");
    if (!Array.isArray(result.data)) {
      throw new Error("The server returned an invalid crop plan list.");
    }
    cropPlans = result.data;
    setPlannerMessage("");
    render();
    return true;
  } catch (error) {
    try {
      cropPlans = readLocalPlans();
      const message = cropPlans.length
        ? `Showing ${cropPlans.length} plan${cropPlans.length === 1 ? "" : "s"} saved on this device. Server sync is unavailable.`
        : `Crop plans could not be loaded from your account. ${error.message}`;
      setPlannerMessage(message, "warning");
      render();
    } catch (storageError) {
      cropPlans = [];
      setPlannerMessage(`Crop plans could not be loaded. ${storageError.message}`, "error");
      render();
    }
    return false;
  }
}

searchInput?.addEventListener("input", render);
statusFilter?.addEventListener("change", render);

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector('[type="submit"]');
  const crop = Object.fromEntries(new FormData(form).entries());
  crop.area = Number(crop.area || 0);
  if (!crop.plantingDate) delete crop.plantingDate;
  if (!crop.expectedHarvestDate) delete crop.expectedHarvestDate;

  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  setPlannerMessage("");

  try {
    await window.Farmiq.api("/api/crops", {
      method: "POST",
      body: JSON.stringify(crop),
    });
    form.reset();
    const refreshed = await loadCrops();
    if (refreshed) setPlannerMessage("Crop plan saved to your account.", "success");
  } catch (error) {
    try {
      const localPlans = readLocalPlans();
      localPlans.unshift({
        ...crop,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("farmiqCrops", JSON.stringify(localPlans));
      cropPlans = localPlans;
      form.reset();
      render();
      setPlannerMessage(`Couldn't sync with your account. This plan is saved on this device only. ${error.message}`, "warning");
    } catch (storageError) {
      setPlannerMessage(`Your crop plan could not be saved. ${storageError.message}`, "error");
    }
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
  }
});

loadCrops();
