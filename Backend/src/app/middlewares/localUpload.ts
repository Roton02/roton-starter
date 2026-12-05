// middlewares/multer.ts
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const baseUploadDir = path.join(__dirname, '..', 'upload');

// Helper to determine folder based on file type
const getSubFolder = (mimetype: string): string => {
  if (mimetype.startsWith('image/')) return 'images';
  if (mimetype.startsWith('video/')) return 'videos';
  if (mimetype === 'application/pdf') return 'pdfs';
  if (
    mimetype === 'application/msword' ||
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  )
    return 'docs';
  return 'others';
};

// Create folder if it doesn't exist
const ensureDirExists = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subFolder = getSubFolder(file.mimetype);
    const finalPath = path.join(baseUploadDir, subFolder);
    ensureDirExists(finalPath);
    cb(null, finalPath);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${path.parse(file.originalname).name}-${Date.now()}${path.extname(file.originalname)}`,
    );
  },
});

const upload = multer({ storage });

export default upload;
