const QRCode = require('qrcode');
const { generateQRCode } = require('../utils/helpers');

class QRCodeService {
  async generateQRCodeData(patrimonyId, code) {
    try {
      // Gerar dados do QR Code com informações do patrimônio
      const qrData = {
        type: 'patrimony',
        id: patrimonyId,
        code: code,
        timestamp: new Date().toISOString()
      };

      return JSON.stringify(qrData);
    } catch (error) {
      throw error;
    }
  }

  async generateQRCodeImage(data, options = {}) {
    try {
      const defaultOptions = {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        quality: 0.92,
        margin: 1,
        width: 300,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      };

      const qrOptions = { ...defaultOptions, ...options };

      // Gerar QR Code como DataURL
      const qrCodeDataURL = await QRCode.toDataURL(data, qrOptions);
      return qrCodeDataURL;
    } catch (error) {
      throw error;
    }
  }

  async generateQRCodeBuffer(data, options = {}) {
    try {
      const defaultOptions = {
        errorCorrectionLevel: 'H',
        type: 'png',
        quality: 0.92,
        margin: 1,
        width: 300
      };

      const qrOptions = { ...defaultOptions, ...options };

      // Gerar QR Code como Buffer
      const qrCodeBuffer = await QRCode.toBuffer(data, qrOptions);
      return qrCodeBuffer;
    } catch (error) {
      throw error;
    }
  }

  generateUniqueCode() {
    return generateQRCode();
  }

  parseQRCodeData(qrData) {
    try {
      return JSON.parse(qrData);
    } catch (error) {
      // Se não for JSON, retornar como string simples
      return { code: qrData };
    }
  }
}

module.exports = new QRCodeService();
