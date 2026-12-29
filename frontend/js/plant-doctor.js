const form = document.getElementById("plantDoctorForm");
const imageInput = document.getElementById("plantImage");
const preview = document.getElementById("imagePreview");
const previewContainer = document.getElementById("imagePreviewContainer");

function readImageAsBase64(file) {
  if (!file) return Promise.resolve(null);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : "";
      resolve(base64 ? { mimeType: file.type, base64 } : null);
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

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
  title.textContent = "Analyzing...";
  message.textContent = "Checking crop symptoms and preparing guidance.";
  try {
    const image = await readImageAsBase64(imageInput?.files?.[0]);
    const response = await window.Farmiq.api("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify({
        message: `${data.cropName} (${data.growthStage}): ${data.symptoms}`,
        context: { growthStage: data.growthStage, ...(image ? { image } : {}) },
      }),
    });
    title.textContent = response.data.source === "gemini" ? "AI Plant Health Guidance" : "Initial Guidance";
    message.textContent = Array.isArray(response.data.advice) ? response.data.advice.join(" ") : String(response.data.advice);
  } catch (error) {
    title.textContent = "Assessment Prepared";
    message.textContent = "Local guidance could not be loaded. Review the symptoms and consult an agricultural specialist.";
  }
});
