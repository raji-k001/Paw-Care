import { useState } from "react";
import api from "../api/axios";
import PetCard from "../components/PetCard";

function Choice({ label, name, value, options, onChange }) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([optionValue, optionLabel]) => (
          <button key={String(optionValue)} type="button" onClick={() => onChange(name, optionValue)}
            className={`rounded-full border px-3 py-1 text-sm ${
              value === optionValue ? "border-orange-600 bg-orange-50 text-orange-700" : "hover:bg-orange-50"
            }`}>
            {optionLabel}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const scoreColor = (score) =>
  score >= 75 ? "bg-green-100 text-green-700" : score >= 55 ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600";

export default function PetQuiz() {
  const [answers, setAnswers] = useState({
    homeType: "flat", hoursAlone: 6, experience: "first", kids: "none", otherPets: false, activity: "medium", species: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (name, value) => setAnswers((a) => ({ ...a, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await api.post("/suitability", answers);
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load suggestions. If the server was asleep, wait a minute and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 pb-20">
      <h1 className="mb-1 text-2xl font-bold">Find your match 🐾</h1>
      <p className="mb-4 text-sm text-gray-500">
        Answer a few questions and we will suggest available pets that suit your life.
      </p>

      <form onSubmit={submit} className="space-y-4 rounded-lg bg-white p-5 shadow">
        <Choice label="Where do you live?" name="homeType" value={answers.homeType} onChange={set}
          options={[["flat", "Flat / apartment"], ["house", "House, no garden"], ["garden", "House with garden"]]} />

        <label className="block text-sm">
          <span className="font-medium">How many hours a day would the pet be alone?</span>
          <input type="number" min="0" max="24" step="1" required value={answers.hoursAlone}
            onChange={(e) => set("hoursAlone", e.target.value)}
            className="mt-1 block w-28 rounded border border-gray-300 px-3 py-2" />
        </label>

        <Choice label="Pet experience" name="experience" value={answers.experience} onChange={set}
          options={[["first", "First pet"], ["some", "Some experience"], ["experienced", "Very experienced"]]} />
        <Choice label="Children at home" name="kids" value={answers.kids} onChange={set}
          options={[["none", "None"], ["young", "Young (under 8)"], ["older", "Older"]]} />
        <Choice label="Other pets at home" name="otherPets" value={answers.otherPets} onChange={set}
          options={[[false, "No"], [true, "Yes"]]} />
        <Choice label="Your activity level" name="activity" value={answers.activity} onChange={set}
          options={[["low", "Calm, mostly home"], ["medium", "Moderately active"], ["high", "Very active, outdoors"]]} />

        <label className="block text-sm">
          <span className="font-medium">Looking for a particular animal?</span>
          <select value={answers.species} onChange={(e) => set("species", e.target.value)}
            className="mt-1 block rounded border border-gray-300 px-3 py-2">
            <option value="">Any animal</option>
            <option value="dog">Dog</option>
            <option value="cat">Cat</option>
            <option value="rabbit">Rabbit</option>
            <option value="bird">Bird</option>
          </select>
        </label>

        <button disabled={loading}
          className="rounded bg-orange-600 px-5 py-2 text-white hover:bg-orange-700 disabled:opacity-50">
          {loading ? "Finding pets..." : "Find my match"}
        </button>
      </form>

      {error && <p className="mt-4 rounded bg-red-100 p-3 text-sm text-red-700">{error}</p>}

      {result && (
        <div className="mt-6 space-y-4">
          {result.matches.length === 0 ? (
            <p className="rounded bg-yellow-50 p-4 text-sm text-yellow-800">
              No available pet fits these answers well right now ({result.checked} pets checked). Try changing an
              answer, or check again later.
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {result.matches.map((m) => (
                <div key={m.pet._id} className="space-y-2">
                  <PetCard pet={m.pet} />
                  <div className="space-y-2 rounded bg-orange-50 p-3 text-sm">
                    <p>
                      <span className={`rounded px-2 py-0.5 text-xs font-semibold ${scoreColor(m.score)}`}>
                        {m.label} · {m.score}%
                      </span>
                    </p>
                    {m.good.length > 0 && (
                      <ul className="space-y-0.5 text-gray-700">
                        {m.good.map((t) => <li key={t}>✓ {t}</li>)}
                      </ul>
                    )}
                    {m.careful.length > 0 && (
                      <ul className="space-y-0.5 text-gray-600">
                        {m.careful.map((t) => <li key={t}>⚠ {t}</li>)}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-400">
            These are suggestions to help you think. Please meet the animal and talk to the shelter before deciding.
          </p>
        </div>
      )}
    </div>
  );
}