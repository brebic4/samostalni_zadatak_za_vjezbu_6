import express from "express";
import { actors } from "../data/actors_data.js";
import {
  pretragaGlumaca,
  potpunaProvjeraKljucevaGlumaca,
  djelomicnaProvjeraKljucevaGlumaca,
} from "../middleware/actors_middleware.js";
import { provjeraGresakaID } from "../middleware/movies_middleware.js";
import { body, param, validationResult } from "express-validator";

const router = express.Router();

//dohvati listu glumaca
router.get("/", (req, res) => {
  if (actors) {
    return res.status(200).json(actors);
  }

  return res.status(400).json({ error: "Nedostaju podaci o glumcima!" });
});

//dohvati podatke o glumcu s određenim id-em
router.get(
  "/:id",
  [
    param("id").isInt().withMessage("Parametar ID nije integer!"),
    provjeraGresakaID,

    pretragaGlumaca,
  ],
  (req, res) => {
    return res.status(200).json(req.actor);
  },
);

//dodaj novog glumca u listu glumaca
router.post(
  "/",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Nedostaje ime glumca!")
      .escape(),
    body("birthYear")
      .notEmpty()
      .withMessage("Nedostaje godina rođenja glumca!")
      .isInt()
      .withMessage("birthYear mora biti integer!")
      .toInt(),

    body().custom((value, { req }) => {
      potpunaProvjeraKljucevaGlumaca(req);
      return true;
    }),
  ],
  (req, res) => {
    let errors = validationResult(req);

    if (errors.isEmpty()) {
      let newActor = req.body;
      let id = actors.length > 0 ? actors.length + 1 : 1;

      newActor = { id: id, ...newActor };
      actors.push(newActor);

      return res.status(201).json(newActor);
    }

    return res.status(400).json({ error: errors.array() });
  },
);

//ažuriraj podatke o glumcu s određenim id-em
router.patch(
  "/:id",
  [
    param("id").isInt().withMessage("Parametar ID nije integer!"),
    provjeraGresakaID,

    body("name").optional().trim().escape(),
    body("birthYear")
      .optional()
      .isInt()
      .withMessage("birthYear mora biti integer!")
      .toInt(),

    body().custom((value, { req }) => {
      djelomicnaProvjeraKljucevaGlumaca(req);
      return true;
    }),

    pretragaGlumaca,
  ],
  (req, res) => {
    let errors = validationResult(req);

    if (errors.isEmpty()) {
      const updatedActor = req.body;
      const index = req.index;

      actors[index] = { ...actors[index], ...updatedActor };
      return res.status(200).json(actors[index]);
    }

    return res.status(400).json({ error: errors.array() });
  },
);

//dohvati glumca po imenu
router.get(
  "/name/:name",
  [param("name").isString().trim().escape()],
  (req, res) => {
    const errors = validationResult(req);

    if (errors.isEmpty()) {
      const name_param = req.params.name;
      const searchedActor = actors.find(
        (actor) => actor.name.toLowerCase() === name_param.toLowerCase(),
      );

      if (searchedActor) {
        return res.status(200).json(searchedActor);
      }

      return res
        .status(404)
        .json({ error: "Glumac s traženim imenom ne postoji!" });
    }

    return res.status(400).json({ error: errors.array() });
  },
);

export default router;
