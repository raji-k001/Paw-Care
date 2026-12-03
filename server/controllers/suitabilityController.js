import Pet from "../models/Pet.js";
import { scorePet, labelFor, MIN_SCORE } from "../utils/suitability.js";

const pick = (value, list) => (list.includes(value) ? value : null);

// POST /api/suitability  (public)
export const getSuggestions = async (req, res) => {
  try {
    const b = req.body;
    const homeType = pick(b.homeType, ["flat", "house", "garden"]);
    const experience = pick(b.experience, ["first", "some", "experienced"]);
    const kids = pick(b.kids, ["none", "young", "older"]);
    const activity = pick(b.activity, ["low", "medium", "high"]);
    const hoursAlone = Number(b.hoursAlone);

    if (!homeType || !experience || !kids || !activity || !Number.isFinite(hoursAlone) || hoursAlone < 0 || hoursAlone > 24) {
      return res.status(400).json({ message: "Please answer every question." });
    }

    const answers = {
      homeType, experience, kids, activity, hoursAlone,
      otherPets: b.otherPets === true || b.otherPets === "true",
    };

    const filter = { status: "Available", listed: { $ne: false } };
    if (["dog", "cat", "bird", "rabbit", "other"].includes(b.species)) filter.species = b.species;

    const pets = await Pet.find(filter)
      .select("name species breed age gender size color location vaccinated sterilized energy goodWithKids goodWithPets images status")
      .limit(200);

    const matches = pets
      .map((pet) => ({ pet, ...scorePet(pet, answers) }))
      .filter((m) => m.score >= MIN_SCORE)
      .sort((x, y) => y.score - x.score)
      .slice(0, 6)
      .map((m) => ({ ...m, label: labelFor(m.score) }));

    res.json({ matches, checked: pets.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};