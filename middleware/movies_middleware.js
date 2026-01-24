import { movies } from "../data/movies_data.js";
import { validationResult } from "express-validator";

export const pretragaFilma = (req, res, next) => {
  const id_param = parseInt(req.params.id);
  const index = movies.findIndex((movie) => movie.id === id_param);

  if (index != -1) {
    req.movie = movies[index];
    req.index = index;
    return next();
  }

  return res.status(404).json({ error: "Traženi film nije pronađen!" });
};

export const provjeraGresakaID = (req, res, next) => {
  let errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  return res.status(400).json({ error: errors.array() });
};

export const potpunaProvjeraKljucevaFilmova = (req) => {
  const dozvoljeniKljucevi = ["title", "year", "genre", "director"];
  const kljucevi = Object.keys(req.body);

  const validKljucevi = kljucevi.every((kljuc) =>
    dozvoljeniKljucevi.includes(kljuc),
  );

  if (validKljucevi && kljucevi.length > 0 && kljucevi.length == 4) return true;
  else {
    throw new Error("Pogreška kod definiranja ključeva!");
  }
};

export const djelomicnaProvjeraKljucevaFilmova = (req) => {
  const dozvoljeniKljucevi = ["title", "year", "genre", "director"];
  const kljucevi = Object.keys(req.body);

  const validKljucevi = kljucevi.every((kljuc) =>
    dozvoljeniKljucevi.includes(kljuc),
  );

  if (validKljucevi && kljucevi.length >= 0 && kljucevi.length <= 4)
    return true;
  else {
    throw new Error("Pogreška kod definiranja ključeva!");
  }
};
