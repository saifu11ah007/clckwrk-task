import multer from 'multer'
import { HttpError } from '../../../shared/httpError.js'

export const MAX_FILE_BYTES = 1024 * 1024 // 1 MB

// Keeps the upload in memory (it is small) and accepts one file, in the "file" field.
const readSingleFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
}).single('file')

function uploadError(err) {
  if (err.code === 'LIMIT_FILE_SIZE') return new HttpError(400, 'The file is larger than 1 MB')
  if (err.code === 'LIMIT_UNEXPECTED_FILE') return missingFileError()
  return new HttpError(400, `Upload failed: ${err.message}`)
}

function missingFileError() {
  return new HttpError(400, 'Attach a CSV file in the "file" field')
}

// Middleware: reads the uploaded file into req.file and turns upload problems into 400s.
export function uploadCsv(req, res, next) {
  readSingleFile(req, res, (err) => {
    if (err) return next(uploadError(err))
    if (!req.file) return next(missingFileError())
    if (!req.file.originalname.toLowerCase().endsWith('.csv')) {
      return next(new HttpError(400, 'The file must be a .csv file'))
    }
    next()
  })
}
