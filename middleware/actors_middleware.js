import { actors } from "../data/actors_data.js";

export const pretragaGlumaca = (req, res, next) => {
  const id_param = parseInt(req.params.id);
  const index = actors.findIndex((actor) => actor.id === id_param);

  if (index != -1) {
    req.actor = actors[index];
    req.index = index;
    return next();
  }

  return res.status(404).json({ error: "Traženi glumac nije pronađen!" });
};

export const potpunaProvjeraKljucevaGlumaca = (req) => {
  const dozvoljeniKljucevi = ["name", "birthYear", "movies"];
  const kljucevi = Object.keys(req.body);

  const validKljucevi = kljucevi.every((kljuc) =>
    dozvoljeniKljucevi.includes(kljuc),
  );

  if (validKljucevi && kljucevi.length >= 2 && kljucevi.length <= 3) {
    return true;
  } else {
    throw new Error("Pogreška kod definiranja ključeva!");
  }
};

export const djelomicnaProvjeraKljucevaGlumaca = (req) => {
  const dozvoljeniKljucevi = ["name", "birthYear", "movies"];
  const kljucevi = Object.keys(req.body);

  const validKljucevi = kljucevi.every((kljuc) =>
    dozvoljeniKljucevi.includes(kljuc),
  );

  if (validKljucevi && kljucevi.length > 0 && kljucevi.length <= 3) return true;
  else {
    throw new Error("Pogreška kod definiranja ključeva!");
  }
};
