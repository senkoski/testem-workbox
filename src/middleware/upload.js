const upload = require('../config/upload');

const handleUploadError = (err, req, res, next) => {
  if (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Arquivo muito grande. Tamanho máximo: 5MB' });
    }
    return res.status(400).json({ error: err.message });
  }
  next();
};

const uploadInvoice = (req, res, next) => {
  upload.single('invoice')(req, res, (err) => {
    handleUploadError(err, req, res, next);
  });
};

const uploadPatrimonyImage = (req, res, next) => {
  upload.single('patrimony')(req, res, (err) => {
    handleUploadError(err, req, res, next);
  });
};

module.exports = {
  uploadInvoice,
  uploadPatrimonyImage,
  handleUploadError
};
