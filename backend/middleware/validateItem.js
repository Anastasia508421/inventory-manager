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

function hasValidImageMagicBytes(buffer, mimeType) {
  if (mimeType === 'jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === 'webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }

  return false;
}

function isValidPhoto(photo) {
  if (photo === undefined || photo === null || photo === '') return true;
  if (typeof photo !== 'string') return false;

  const matches = photo.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!matches) return false;

  const mimeType = matches[1];
  const base64Data = matches[2];
  const buffer = Buffer.from(base64Data, 'base64');

  const maxBytes = 2 * 1024 * 1024; // 2 MB
  if (buffer.length === 0 || buffer.length > maxBytes) return false;

  return hasValidImageMagicBytes(buffer, mimeType);
}

function validateItem(req, res, next) {
  const { name, serialNumber, value, category, purchaseDate, photo } = req.body ?? {};

  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Numele obiectului este obligatoriu.'
    });
  }

  if (typeof serialNumber !== 'string' || serialNumber.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Numărul de serie este obligatoriu.'
    });
  }

  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return res.status(400).json({
      success: false,
      message: 'Valoarea trebuie să fie un număr finit, mai mare sau egal cu 0.'
    });
  }

  if (typeof category !== 'string' || category.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Categoria este obligatorie.'
    });
  }

  if (!isValidCalendarDate(purchaseDate)) {
    return res.status(400).json({
      success: false,
      message: 'Data achiziției trebuie să fie validă, în format YYYY-MM-DD.'
    });
  }

  if (!isValidPhoto(photo)) {
    return res.status(400).json({
      success: false,
      message: 'Fotografia trebuie să fie un fișier valid JPEG, PNG sau WebP de maxim 2 MB.'
    });
  }

  next();
}

module.exports = {
  validateId,
  validateItem
};