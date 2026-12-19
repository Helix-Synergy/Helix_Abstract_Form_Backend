const multer = require("multer");

// Use memory storage — no disk, no temp files, works on all deployment platforms
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB per file
  fileFilter: (req, file, cb) => {
    const extension = require("path").extname(file.originalname || "").toLowerCase();
    const mimeTypes = {
      photo: new Map([
        [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"],
        [".png", "image/png"], [".webp", "image/webp"]
      ]),
      abstract: new Map([
        [".pdf", "application/pdf"],
        [".doc", "application/msword"],
        [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
      ]),
      biography: new Map([
        [".pdf", "application/pdf"],
        [".doc", "application/msword"],
        [".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
      ])
    };
    const allowed = mimeTypes[file.fieldname];
    if (allowed && allowed.get(extension) === file.mimetype) return cb(null, true);
    return cb(new Error("Unsupported file type for this upload field"), false);
  }
});

module.exports = upload;