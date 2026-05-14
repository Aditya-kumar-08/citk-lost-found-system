// ============================================
// CITK LOST & FOUND — SHARED APP LOGIC
// ============================================

/**
 * Show an alert and auto-hide after 4 seconds
 */
function showAlert(alertId) {
  const alert = document.getElementById(alertId);
  if (!alert) return;
  alert.style.display = 'block';
  setTimeout(() => {
    alert.style.display = 'none';
  }, 4000);
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Compress and convert an image file to base64 data URL
 * Max dimensions: 400x400px, quality: 0.7
 */
function compressAndConvertImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function (e) {
      const img = new Image();
      img.onload = function () {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 400;
        let width = img.width;
        let height = img.height;

        // Scale down
        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
/**
 * Setup image preview
 */
function setupImagePreview(inputId, previewContainerId, imageId) {

  const input = document.getElementById(inputId);

  if (!input) return;

  input.addEventListener('change', function (e) {

    const file = e.target.files[0];
    if (!file) return;
    // File validation
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    const maxSize = 2 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {

      alert(
        'Only JPG, PNG, and WEBP images are allowed'
      );

      input.value = '';

      return;
    }

    if (file.size > maxSize) {

      alert(
        'Image size must be less than 2MB'
      );

      input.value = '';

      return;
    }


    const preview = document.getElementById(previewContainerId);
    const img = document.getElementById(imageId);

    const reader = new FileReader();

    reader.onload = function (ev) {

      img.src = ev.target.result;

      preview.style.display = 'block';

    };

    reader.readAsDataURL(file);

  });

}
/**
 * Validate item form
 */
function validateItemForm(data) {

  // Name validation
  if (!data.name || data.name.length < 3) {

    return 'Item name must be at least 3 characters';

  }

  // Description validation
  if (!data.description || data.description.length < 10) {

    return 'Description must be at least 10 characters';

  }

  if (data.description.length > 500) {

    return 'Description too long (max 500 characters)';

  }

  // Location validation
  if (!data.location || data.location.length < 3) {

    return 'Location must be valid';

  }

  // Contact validation
 const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const phoneRegex =
  /^[0-9]{10}$/;

if (
  !emailRegex.test(data.contact) &&
  !phoneRegex.test(data.contact)
) {

  return 'Enter valid email or 10-digit phone number';

}

  return null;

}
/**
 * Setup lost/found form submission
 */
function setupItemForm(config) {

  const form = document.getElementById(config.formId);

  if (!form) return;

  form.addEventListener('submit', async function (e) {

    e.preventDefault();

    const btn = document.getElementById(config.submitBtnId);

    btn.textContent = 'Submitting...';
    btn.disabled = true;
    const formData = {

      name:
        document.getElementById(config.nameId)
          .value.trim(),

      category:
        document.getElementById(config.categoryId)
          .value,

      description:
        document.getElementById(config.descriptionId)
          .value.trim(),

      location:
        document.getElementById(config.locationId)
          .value.trim(),

      contact:
        document.getElementById(config.contactId)
          .value.trim()

    };

    const validationError =
      validateItemForm(formData);

    if (validationError) {

      alert(validationError);

      btn.disabled = false;
      btn.textContent =
        config.defaultButtonText;

      return;

    }
    try {

      const imageFile =
        document.getElementById(config.imageInputId).files[0];

      let imageData = '';

      if (imageFile) {

        imageData = await compressAndConvertImage(imageFile);

      }

      await db.collection(config.collection).add({

        name: formData.name,

        category: formData.category,

        description: formData.description,


        location: formData.location,


        contact: formData.contact,

        image: imageData,

        status: 'open',

        type: config.type,

        createdAt:
          firebase.firestore.FieldValue.serverTimestamp()

      });

      showAlert(config.successAlertId);

      form.reset();

      document.getElementById(
        config.previewContainerId
      ).style.display = 'none';

    } catch (err) {

      console.error(err);

      showAlert(config.errorAlertId);

    }

    btn.textContent = config.defaultButtonText;
    btn.disabled = false;

  });

}
console.log('✅ App.js loaded successfully');