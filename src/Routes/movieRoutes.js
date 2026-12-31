import express from "express";
import { getAllMovies, uploadMoviePoster, deleteMoviePoster, getSingleMovie } from "../controller/movie_controller.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { getMoviesQuerySchema, movieIdParamsSchema } from "../validators/movie_zod_validation.js";
// POSTER UPLOAD: auth, role check and multer middleware
import authMiddleware from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";
import { uploadPoster } from "../middleware/uploadImage.js";

// configure the router ;
const router = express.Router();


router.get('/movies', validateRequest(getMoviesQuerySchema, "query"), getAllMovies);
router.get('/movie/:id', validateRequest(movieIdParamsSchema, "params"), getSingleMovie);

router.put(
  '/movies/:id/poster',
  authMiddleware,
  authorize("ADMIN"),
  validateRequest(movieIdParamsSchema, "params"),
  uploadPoster,
  uploadMoviePoster
);

router.delete(
  '/movies/:id/poster',
  authMiddleware,
  authorize("ADMIN"),
  validateRequest(movieIdParamsSchema, "params"),
  deleteMoviePoster
);

export default router;
