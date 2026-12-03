const LEVELS = ["low", "medium", "high"];

export const MIN_SCORE = 35;
export const labelFor = (score) => (score >= 75 ? "Great match" : score >= 55 ? "Good match" : "Possible match");

// pet: a pet record. a: the person's answers. Returns { score, good, careful }.
export const scorePet = (pet, a) => {
  let score = 50;
  const good = []; // reasons it fits
  const careful = []; // things to think about

  const add = (points, text) => {
    score += points;
    (points > 0 ? good : careful).push(text);
  };

  const isDog = pet.species === "dog";

  // 1. Home and size (dogs only)
  if (isDog) {
    if (a.homeType === "flat") {
      if (pet.size === "small") add(15, "Its small size suits a flat");
      if (pet.size === "large") add(-25, "Large dogs need a lot of space, and a flat may feel tight");
    } else if (a.homeType === "garden") {
      if (pet.size === "large") add(10, "A garden gives a large dog room to move");
      else if (pet.size === "medium") add(8, "A garden is great for a medium-sized dog");
    }
  }

  // 2. Time alone each day
  if (isDog) {
    if (a.hoursAlone > 8) add(-30, `Dogs usually need company, and ${a.hoursAlone} hours alone is a lot`);
    else if (a.hoursAlone > 6) add(-10, "Dogs may feel lonely when left alone for more than 6 hours");
    else if (a.hoursAlone <= 4) add(10, "You are home often, which dogs enjoy");
  } else if (a.hoursAlone > 10) {
    add(-10, "It would be alone for a very long time each day");
  }

  // 3. Experience
  if (a.experience === "first") {
    if (pet.energy === "high") add(-10, "High-energy animals can be hard for first-time owners");
    if (isDog && pet.size === "large") add(-10, "Large dogs can be hard for first-time owners");
  } else if (a.experience === "experienced" && pet.energy === "high") {
    add(5, "Your experience helps with a high-energy animal");
  }

  // 4. Children
  if (a.kids !== "none") {
    const bonus = a.kids === "young" ? 20 : 10;
    const penalty = a.kids === "young" ? -40 : -20;
    if (pet.goodWithKids === true) add(bonus, "Recorded as good with children");
    else if (pet.goodWithKids === false) add(penalty, "Not recommended for homes with children");
    else add(-5, "Good with children is not recorded. Ask the shelter");
  }

  // 5. Other pets at home
  if (a.otherPets) {
    if (pet.goodWithPets === true) add(15, "Recorded as good with other pets");
    else if (pet.goodWithPets === false) add(-30, "Does better as the only pet");
    else add(-3, "Good with other pets is not recorded. Ask the shelter");
  }

  // 6. Activity level
  if (LEVELS.includes(pet.energy)) {
    const gap = Math.abs(LEVELS.indexOf(pet.energy) - LEVELS.indexOf(a.activity));
    if (gap === 0) add(20, `Its ${pet.energy} energy matches your lifestyle`);
    else if (gap === 1) add(5, "Its energy level is close to your lifestyle");
    else add(-20, `Its ${pet.energy} energy does not match your ${a.activity}-activity lifestyle`);
  } else {
    careful.push("Energy level is not recorded");
  }

  // 7. Vaccination
  if (pet.vaccinated) add(5, "Already vaccinated");

  return { score: Math.max(0, Math.min(100, score)), good, careful };
};