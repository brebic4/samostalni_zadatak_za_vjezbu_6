import express from "express";
import { movies } from "../data/movies_data.js";
import {
  pretragaFilma,
  provjeraGresakaID,
  potpunaProvjeraKljucevaFilmova,
  djelomicnaProvjeraKljucevaFilmova,
} from "../middleware/movies_middleware.js";
import { body, param, query, validationResult } from "express-validator";

const router = express.Router();

//dohvati listu filmova
router.get(
  "/",
  [
    query("min_year")
      .optional()
      .isInt()
      .withMessage("min_year nije integer!")
      .toInt(),
    query("max_year")
      .optional()
      .isInt()
      .withMessage("max_year nije integer!")
      .toInt(),

    query().custom((value, { req }) => {
      const min_year = req.query.min_year;
      const max_year = req.query.max_year;

      if (min_year != undefined && max_year != undefined) {
        if (min_year >= max_year) {
          throw new Error("min_year mora biti manji od max_year!");
        }
      }

      return true;
    }),
  ],
  (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array() });
    }

    let movies_copy = movies;

    const min_year = req.query.min_year;
    const max_year = req.query.max_year;

    if (min_year !== undefined) {
      movies_copy = movies_copy.filter((movie) => movie.year >= min_year);
    }

    if (max_year !== undefined) {
      movies_copy = movies_copy.filter((movie) => movie.year <= max_year);
    }

    return res.status(200).json(movies_copy);
  },
);

//dohvati film po id-u
router.get(
  "/:id",
  [
    param("id").isInt().withMessage("Parametar ID nije integer!"),
    provjeraGresakaID,
    pretragaFilma,
  ],
  (req, res) => {
    return res.status(200).json(req.movie);
  },
);

//dodaj novi film u listu filmova
router.post(
  "/",
  [
    body("title").notEmpty().withMessage("Nedostaje naslov filma!").escape(),
    body("year")
      .notEmpty()
      .withMessage("Nedostaje godina filma!")
      .isInt()
      .withMessage("year mora biti integer!")
      .toInt(),
    body("genre").notEmpty().withMessage("Nedostaje žanr filma!").escape(),
    body("director")
      .notEmpty()
      .withMessage("Nedostaje redatelj filma!")
      .escape(),
    body().custom((value, { req }) => {
      potpunaProvjeraKljucevaFilmova(req);
      return true;
    }),
  ],
  (req, res) => {
    let errors = validationResult(req);

    if (errors.isEmpty()) {
      let newMovie = req.body;
      let id = movies.length == 0 ? 1 : movies.length + 1;

      newMovie = { id: id, ...newMovie };
      movies.push(newMovie);

      return res.status(201).json(newMovie);
    }

    return res.status(400).json({ error: errors.array() });
  },
);

//ažuriraj podatke o filmu s određenim id-om
router.patch(
  "/:id",
  [
    param("id").isInt().withMessage("Parametar ID nije integer!"),
    provjeraGresakaID,

    body("title").optional().trim().escape(),
    body("genre").optional().trim().escape(),
    body("director").optional().trim().escape(),
    body("year")
      .optional()
      .isInt()
      .withMessage("Godina mora biti integer!")
      .toInt(),

    body().custom((value, { req }) => {
      djelomicnaProvjeraKljucevaFilmova(req);
      return true;
    }),

    pretragaFilma,
  ],
  (req, res) => {
    let errors = validationResult(req);

    if (errors.isEmpty()) {
      let updatedMovie = req.body;
      let index = req.index;

      movies[index] = { ...movies[index], ...updatedMovie };

      return res.status(200).json(movies[index]);
    }

    return res.status(400).json({ error: errors.array() });
  },
);

export default router;
