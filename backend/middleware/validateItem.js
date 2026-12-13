function validateId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'ID-ul trebuie să fie un număr întreg pozitiv.'
    });
  }
  next();
}

function isValidCalendarDate(dateString) {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isValidPhoto(photo) {
  if (photo === undefined || photo === null || photo === '') return true;
  if (typeof photo !== 'string') return false;

  const matches = photo.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!matches) return false;

  const base64Data = matches[2];
  const sizeInBytes = Buffer.byteLength(base64Data, 'base64');
  const maxBytes = 2 * 1024 * 1024; // 2 MB
  return sizeInBytes <= maxBytes;
}

function validateItem(req, res, next) {
  const { name, serialNumber, value, category, purchaseDate, photo } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ success: false, message: 'Numele obiectului este obligatoriu.' });
  }

  if (!serialNumber || typeof serialNumber !== 'string' || serialNumber.trim() === '') {
    return res.status(400).json({ success: false, message: 'Numărul de serie este obligatoriu.' });
  }

  const numValue = Number(value);
  if (value === undefined || value === null || typeof value === 'boolean' || !Number.isFinite(numValue) || numValue < 0) {
    return res.status(400).json({ success: false, message: 'Valoarea trebuie să fie un număr finit, mai mare sau egal cu 0.' });
  }

  if (!category || typeof category !== 'string' || category.trim() === '') {
    return res.status(400).json({ success: false, message: 'Categoria este obligatorie.' });
  }

  if (!isValidCalendarDate(purchaseDate)) {
    return res.status(400).json({ success: false, message: 'Data achiziției trebuie să fie validă, în format YYYY-MM-DD.' });
  }

  if (!isValidPhoto(photo)) {
    return res.status(400).json({ success: false, message: 'Fotografia trebuie să fie JPEG, PNG sau WebP și să nu depășească 2 MB.' });
  }

  next();
}

module.exports = {
  validateId,
  validateItem
};
