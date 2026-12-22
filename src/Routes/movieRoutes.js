import express from "express";
import { getAllMovies } from "../controller/movie_controller.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { getMoviesQuerySchema } from "../validators/movie_zod_validation.js";

// configure the router ;
const router = express.Router();


// movie routes
router.get('/movies', validateRequest(getMoviesQuerySchema), getAllMovies);

export default router;
