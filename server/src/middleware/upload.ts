// File upload middleware using Multer

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';
import { appConfig } from '@/config/app';

// Ensure upload directories exist
const uploadPath = path.join(process.cwd(), 'images', 'profile');
const ensureDirectoryExists = (dirPath: string) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

ensureDirectoryExists(uploadPath);

// Storage configuration
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, uploadPath);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    // Get user_id from authenticated request (set by auth middleware)
    const userId = (req as any).user?.userId || (req as any).user?.id;
    
    // Generate unique filename: user_id-timestamp-random-extension
    const timestamp = Date.now();
    const random = Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    
    // If user_id is available, include it in filename for uniqueness
    // Format: userId-timestamp-random.ext
    let filename: string;
    if (userId) {
      // Sanitize userId (remove any special characters that might cause issues)
      const sanitizedUserId = String(userId).replace(/[^a-zA-Z0-9-_]/g, '_');
      filename = `${sanitizedUserId}-${timestamp}-${random}${ext}`;
    } else {
      // Fallback if user_id is not available (shouldn't happen in authenticated routes)
      const basename = path.basename(file.originalname, ext);
      filename = `${basename}-${timestamp}-${random}${ext}`;
    }
    
    cb(null, filename);
  },
});

// File filter - only allow images
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Only ${allowedMimes.join(', ')} are allowed.`));
  }
};

// Multer configuration
export const uploadProfileImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: appConfig.upload.maxFileSize, // 10MB default
  },
});

// Multer error handler wrapper
const handleMulterError = (err: any, req: any, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB',
      });
    }
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload error',
    });
  }
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Invalid file',
    });
  }
  next();
};

// Single file upload middleware for profile images
export const uploadSingleProfileImage = (req: any, res: any, next: any) => {
  uploadProfileImage.single('profileImage')(req, res, (err: any) => {
    if (err) {
      return handleMulterError(err, req, res, next);
    }
    next();
  });
};

