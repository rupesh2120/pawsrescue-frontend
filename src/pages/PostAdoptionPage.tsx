import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createAdoptionPost, fetchMyAdoptionPosts, updateAdoptionPost, type AdoptionFormData } from "../utils/adoptionApi";

const initialForm: AdoptionFormData = {
  name: "",
  species: "Dog",
  location: { city: "" },
  photos: [""],
  health: { vaccinated: false },
};

export const PostAdoptionPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!editId) return;
    void fetchMyAdoptionPosts().then((posts) => {
      const post = posts.find((item) => item._id === editId);
      if (post) {
        setForm({
          name: post.name,
          species: post.species,
          location: post.location,
          photos: post.photos,
          breed: post.breed,
          age: post.age,
          gender: post.gender,
          about: post.about,
          attributes: post.attributes,
          health: post.health,
          rescuedDate: post.rescuedDate,
          adoptionFee: post.adoptionFee,
        });
      }
    }).catch((requestError) => console.error("Draft request failed:", requestError));
  }, [editId]);

  const updateField = <Key extends keyof AdoptionFormData>(key: Key, value: AdoptionFormData[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async () => {
    setError("");
    const photo = form.photos[0]?.trim();
    if (!form.name.trim() || !form.species || !form.location.city.trim() || !photo) {
      setError("Name, species, city, and one photo URL are required.");
      return;
    }

    setIsSaving(true);
    try {
      const data = {
        ...form,
        name: form.name.trim(),
        location: { city: form.location.city.trim(), address: form.location.address?.trim() },
        photos: [photo],
      };
      if (editId) await updateAdoptionPost(editId, data);
      else await createAdoptionPost(data);
      navigate("/profile?tab=posts");
    } catch (requestError) {
      setError("We could not save your post. Please check the details and try again.");
      console.error("Adoption post failed:", requestError);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-80px)] bg-orange-50 px-4 py-12 sm:py-16">
      <section className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-xl sm:p-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[rgb(var(--color-primary))]">Help a pet find home</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">Post for adoption</h1>
          <p className="mt-2 text-gray-600">Start with the essentials. You can add details and publish later from My Posts.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="field-label">Pet name *</span><input className="field-input" value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="e.g. Max" /></label>
          <label><span className="field-label">Species *</span><select className="field-input" value={form.species} onChange={(event) => updateField("species", event.target.value)}><option>Dog</option><option>Cat</option><option>Bird</option><option>Rabbit</option><option>Other</option></select></label>
          <label><span className="field-label">Breed</span><input className="field-input" value={form.breed ?? ""} onChange={(event) => updateField("breed", event.target.value)} placeholder="e.g. Golden Retriever" /></label>
          <label><span className="field-label">City *</span><input className="field-input" value={form.location.city} onChange={(event) => updateField("location", { ...form.location, city: event.target.value })} placeholder="e.g. San Francisco" /></label>
          <label><span className="field-label">Address</span><input className="field-input" value={form.location.address ?? ""} onChange={(event) => updateField("location", { ...form.location, address: event.target.value })} placeholder="Shelter or neighborhood" /></label>
          <label><span className="field-label">Age</span><input type="number" min="0" className="field-input" value={form.age ?? ""} onChange={(event) => updateField("age", event.target.value ? Number(event.target.value) : undefined)} placeholder="Years" /></label>
          <label><span className="field-label">Gender</span><select className="field-input" value={form.gender ?? ""} onChange={(event) => updateField("gender", event.target.value || undefined)}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Unknown</option></select></label>
          <label className="sm:col-span-2"><span className="field-label">Photo URL *</span><input type="url" className="field-input" value={form.photos[0]} onChange={(event) => updateField("photos", [event.target.value])} placeholder="https://..." /></label>
          <label className="sm:col-span-2"><span className="field-label">About the pet</span><textarea className="field-input min-h-28" value={form.about ?? ""} onChange={(event) => updateField("about", event.target.value)} placeholder="Tell adopters about their personality and needs" /></label>
          <label className="flex items-center gap-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.health?.vaccinated ?? false} onChange={(event) => updateField("health", { ...form.health, vaccinated: event.target.checked })} /> Vaccinated</label>
        </div>

        {error && <p className="mt-5 text-sm font-medium text-red-600" role="alert">{error}</p>}
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => navigate(-1)} className="rounded-md border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50">Cancel</button><button type="button" disabled={isSaving} onClick={() => void handleSubmit()} className="rounded-md px-5 py-3 font-semibold text-white transition hover:shadow-lg disabled:opacity-60" style={{ backgroundColor: "rgb(var(--color-primary))" }}>{isSaving ? "Saving..." : editId ? "Save details" : "Save draft"}</button></div>
      </section>
    </main>
  );
};
