const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDirs = ['uploads', 'uploads/invoices', 'uploads/patrimony', 'uploads/temp'];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/temp';
    
    if (file.fieldname === 'invoice') {
      uploadPath = 'uploads/invoices';
    } else if (file.fieldname === 'patrimony') {
      uploadPath = 'uploads/patrimony';
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'invoice') {
    if (file.mimetype === 'text/xml' || file.mimetype === 'application/xml' || path.extname(file.originalname).toLowerCase() === '.xml') {
      cb(null, true);
    } else {
      cb(new Error('Apenas arquivos XML são permitidos para notas fiscais!'), false);
    }
  } else if (file.fieldname === 'patrimony') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas imagens são permitidas para patrimônio!'), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

module.exports = upload;
