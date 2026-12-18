const form = document.getElementById("plantDoctorForm");
const imageInput = document.getElementById("plantImage");
const preview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("imagePreviewContainer");

imageInput?.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return previewContainer?.classList.add("hidden");
  if (!file.type.startsWith("image/")) {
    imageInput.value = "";
    alert("Please select an image file.");
    return;
  }
  preview.src = URL.createObjectURL(file);
  previewContainer?.classList.remove("hidden");
});

document.getElementById("removeImage")?.addEventListener("click", () => {
  imageInput.value = "";
  preview.removeAttribute("src");
  previewContainer?.classList.add("hidden");
});

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  const section = document.getElementById("statusSection");
  const title = document.getElementById("statusTitle");
  const message = document.getElementById("statusMessage");
  section?.classList.remove("hidden");
  if (!data.cropName || !data.growthStage || !data.symptoms) {
    title.textContent = "More Information Needed";
    message.textContent = "Enter the plant name, growth stage, and symptoms.";
    return;
  }
  try {
    const response = await window.Farmiq.api("/api/ai/advice", {
      method: "POST",
      body: JSON.stringify({ message: `${data.cropName}: ${data.symptoms}`, context: { growthStage: data.growthStage } }),
    });
    title.textContent = "Initial Guidance";
    message.textContent = Array.isArray(response.data.advice) ? response.data.advice.join(" ") : String(response.data.advice);
  } catch (error) {
    title.textContent = "Assessment Prepared";
    message.textContent = "Local guidance could not be loaded. Review the symptoms and consult an agricultural specialist.";
  }
});