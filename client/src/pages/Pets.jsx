import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import api from "../api/axios";
import PetCard from "../components/PetCard";

const initialFilters = {
  search: "", species: "", gender: "", size: "",
  location: "", vaccinated: "", status: "Available",
};

const inputClass = "rounded border border-gray-300 px-3 py-2 text-sm";

export default function Pets() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ pets: [], pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = { page, limit: 9 };
        Object.entries(filters).forEach(([key, value]) => {
          if (value) params[key] = value;
        });
        const res = await api.get("/pets", { params });
        if (!ignore) setResult(res.data);
      } catch (err) {
        if (!ignore) setError(err.response?.data?.message || t("pets.loadError"));
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [filters, page, t]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-20">
      <h1 className="mb-4 text-2xl font-bold">{t("pets.title")}</h1>

      <div className="mb-6 grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-4">
        <input name="search" value={filters.search} onChange={handleChange}
          placeholder={t("pets.searchPlaceholder")} className={inputClass} />
        <input name="location" value={filters.location} onChange={handleChange}
          placeholder={t("pets.cityPlaceholder")} className={inputClass} />
        <select name="species" value={filters.species} onChange={handleChange} className={inputClass}>
          <option value="">{t("pets.anySpecies")}</option>
          {["dog", "cat", "bird", "rabbit", "other"].map((s) => (
            <option key={s} value={s}>{t(`species.${s}`)}</option>
          ))}
        </select>
        <select name="gender" value={filters.gender} onChange={handleChange} className={inputClass}>
          <option value="">{t("pets.anyGender")}</option>
          <option value="male">{t("gender.male")}</option>
          <option value="female">{t("gender.female")}</option>
        </select>
        <select name="size" value={filters.size} onChange={handleChange} className={inputClass}>
          <option value="">{t("pets.anySize")}</option>
          {["small", "medium", "large"].map((s) => (
            <option key={s} value={s}>{t(`size.${s}`)}</option>
          ))}
        </select>
        <select name="vaccinated" value={filters.vaccinated} onChange={handleChange} className={inputClass}>
          <option value="">{t("pets.vaccinationAny")}</option>
          <option value="true">{t("pets.vaccinatedOnly")}</option>
        </select>
        <select name="status" value={filters.status} onChange={handleChange} className={inputClass}>
          <option value="">{t("pets.anyStatus")}</option>
          {["Available", "Pending", "Adopted"].map((s) => (
            <option key={s} value={s}>{t(`status.${s}`)}</option>
          ))}
        </select>
        <button onClick={() => { setFilters(initialFilters); setPage(1); }}
          className="rounded border border-orange-600 px-3 py-2 text-sm text-orange-600 hover:bg-orange-50">
          {t("pets.clear")}
        </button>
      </div>

      {error && <p className="mb-4 rounded bg-red-100 p-3 text-red-700">{error}</p>}
      {loading ? (
        <p className="text-gray-500">{t("pets.loading")}</p>
      ) : result.pets.length === 0 ? (
        <p className="text-gray-500">{t("pets.none")}</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500">{t("pets.found", { total: result.total })}</p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.pets.map((pet) => <PetCard key={pet._id} pet={pet} />)}
          </div>
          <div className="mt-6 flex items-center justify-center gap-4">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}
              className="rounded border px-3 py-1 disabled:opacity-40">{t("pets.previous")}</button>
            <span className="text-sm">{t("pets.pageOf", { page: result.page, pages: result.pages })}</span>
            <button disabled={page >= result.pages} onClick={() => setPage(page + 1)}
              className="rounded border px-3 py-1 disabled:opacity-40">{t("pets.next")}</button>
          </div>
        </>
      )}
    </div>
  );
}