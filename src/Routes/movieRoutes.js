import express from "express";
import { getAllMovies } from "../controller/movie_controller.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { getMoviesQuerySchema } from "../validators/movie_zod_validation.js";

// configure the router ;
const router = express.Router();


router.get('/movies', validateRequest(getMoviesQuerySchema, "query"), getAllMovies);

export default router;
