import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ImagePlus, LocateFixed } from "lucide-react";
import { createAdoptionPost, fetchMyAdoptionPosts, publishAdoptionPost, type AdoptionFormData } from "../utils/adoptionApi";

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
  const [requiredErrors, setRequiredErrors] = useState({
    name: false,
    species: false,
    city: false,
    photo: false,
  });
  const [isLoading, setIsLoading] = useState(Boolean(editId));
  const [isSaving, setIsSaving] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("photos", [reader.result]);
        clearRequiredError("photo");
        setError("");
      }
    };
    reader.onerror = () => setError("We could not read that image. Please try again.");
    reader.readAsDataURL(file);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location services.");
      return;
    }

    setError("");
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const params = new URLSearchParams({
            lat: String(coords.latitude),
            lon: String(coords.longitude),
            format: "json",
          });
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`);
          if (!response.ok) throw new Error("Reverse geocoding failed");

          const result = (await response.json()) as {
            display_name?: string;
            address?: {
              city?: string;
              town?: string;
              village?: string;
              municipality?: string;
            };
          };
          const city = result.address?.city ?? result.address?.town ?? result.address?.village ?? result.address?.municipality;
          if (!city) throw new Error("Could not determine city");

          setForm((current) => ({
            ...current,
            location: {
              ...current.location,
              city,
              address: result.display_name ?? current.location.address,
              coordinates: {
                type: "Point",
                coordinates: [coords.longitude, coords.latitude],
              },
            },
          }));
        } catch (requestError) {
          console.error("Current location lookup failed:", requestError);
          setError("We could not read your address. Please enter your city manually.");
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        setError("Location permission was denied. Please enter your city manually.");
      },
    );
  };

  useEffect(() => {
    if (!editId) {
      setIsLoading(false);
      return;
    }
    let active = true;
    setIsLoading(true);
    void fetchMyAdoptionPosts().then((posts) => {
      if (!active) return;
      const post = posts.find((item) => item._id === editId);
      if (!post) {
        setError("This adoption post could not be found.");
        return;
      }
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
          availableSince: post.availableSince,
          adoptionFee: post.adoptionFee,
        });
      }
    }).catch((requestError) => {
      if (!active) return;
      console.error("Draft request failed:", requestError);
      setError("We could not load this post. Please reload and try again.");
    }).finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [editId]);

  const updateField = <Key extends keyof AdoptionFormData>(key: Key, value: AdoptionFormData[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const clearRequiredError = (field: keyof typeof requiredErrors) => {
    setRequiredErrors((current) => ({ ...current, [field]: false }));
  };

  const handleSubmit = async () => {
    if (isSaving || isLoading) return;
    setError("");
    const photo = form.photos[0]?.trim();
    const nextRequiredErrors = {
      name: !form.name.trim(),
      species: !form.species,
      city: !form.location.city.trim(),
      photo: !photo,
    };
    setRequiredErrors(nextRequiredErrors);

    if (Object.values(nextRequiredErrors).some(Boolean)) {
      setError("Name, species, city, and one photo URL are required.");
      return;
    }

    setIsSaving(true);
    try {
      const data = {
        ...form,
        name: form.name.trim(),
        attributes: form.attributes?.map((attribute) => attribute.trim()).filter(Boolean),
        location: {
          ...form.location,
          city: form.location.city.trim(),
          address: form.location.address?.trim(),
        },
        photos: [photo],
      };
      if (editId) await publishAdoptionPost(editId, data);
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
    <main className="min-h-[calc(100dvh-60px)] lg:min-h-[calc(100dvh-76px)] bg-orange-50 px-3 py-6 sm:px-4 sm:py-16">
      <section className="mx-auto max-w-3xl rounded-lg bg-white p-4 shadow-xl sm:p-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[rgb(var(--color-primary))]">Help a pet find home</p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-gray-900">Post for adoption</h1>
          <p className="mt-2 text-gray-600">{editId ? "Add any details you want, then post for adoption in one step. Extra pet details are optional." : "Start with the essentials and save a draft. Add optional details and publish from My Posts."}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="field-label">Pet name <span className="text-red-400">*</span></span><input className="field-input" value={form.name} onChange={(event) => { updateField("name", event.target.value); clearRequiredError("name"); }} placeholder="e.g. Max" />{requiredErrors.name && <span className="field-error">This field is required.</span>}</label>
          <label><span className="field-label">Species <span className="text-red-400">*</span></span><select className="field-input" value={form.species} onChange={(event) => { updateField("species", event.target.value); clearRequiredError("species"); }}><option value="">Select species</option><option>Dog</option><option>Cat</option><option>Bird</option><option>Rabbit</option><option>Other</option></select>{requiredErrors.species && <span className="field-error">This field is required.</span>}</label>
          <label><span className="field-label">Breed</span><input className="field-input" value={form.breed ?? ""} onChange={(event) => updateField("breed", event.target.value)} placeholder="e.g. Golden Retriever" /></label>
          <div>
            <span className="field-label">City <span className="text-red-400">*</span></span>
            <input className="field-input" value={form.location.city} onChange={(event) => { updateField("location", { ...form.location, city: event.target.value, coordinates: undefined }); clearRequiredError("city"); }} placeholder="e.g. Bangalore" />
            {requiredErrors.city && <span className="field-error">This field is required.</span>}
          </div>
          <div>
            <span className="field-label">Address</span>
            <input className="field-input" value={form.location.address ?? ""} onChange={(event) => updateField("location", { ...form.location, address: event.target.value, coordinates: undefined })} placeholder="Shelter or neighborhood" />
            <button type="button" onClick={handleUseCurrentLocation} disabled={isLocating} className="mt-3 flex items-center gap-2 text-sm font-semibold text-[rgb(var(--color-primary))] hover:underline disabled:opacity-60">
              <LocateFixed size={17} />
              {isLocating ? "Finding your address..." : "Use current location"}
            </button>
            {form.location.coordinates && <p className="mt-2 text-xs text-green-700">Location coordinates added for nearby searches.</p>}
          </div>
          <label><span className="field-label">Age</span><input type="number" min="0" className="field-input" value={form.age ?? ""} onChange={(event) => updateField("age", event.target.value ? Number(event.target.value) : undefined)} placeholder="Years" /></label>
          <label><span className="field-label">Gender</span><select className="field-input" value={form.gender ?? ""} onChange={(event) => updateField("gender", event.target.value || undefined)}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Unknown</option></select></label>
          <div className="sm:col-span-2">
            <span className="field-label">Photo URL <span className="text-red-400">*</span></span>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input type="url" className="field-input sm:flex-1" value={form.photos[0].startsWith("data:") ? "" : form.photos[0]} onChange={(event) => { updateField("photos", [event.target.value]); clearRequiredError("photo"); }} placeholder="https://..." />
              <label className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-orange-50">
                <ImagePlus size={18} />
                Upload image
                <input type="file" accept="image/*" className="sr-only" onChange={(event) => { handlePhotoUpload(event.target.files?.[0]); event.currentTarget.value = ""; }} />
              </label>
            </div>
            {form.photos[0].startsWith("data:") && <img src={form.photos[0]} alt="Selected pet" className="mt-3 h-32 w-32 rounded-md object-cover" />}
            {requiredErrors.photo && <span className="field-error">This field is required.</span>}
          </div>
          <label className="sm:col-span-2"><span className="field-label">About the pet</span><textarea className="field-input min-h-28" value={form.about ?? ""} onChange={(event) => updateField("about", event.target.value)} placeholder="Tell adopters about their personality and needs" /></label>
          <label><span className="field-label">Attributes</span><input className="field-input" value={form.attributes?.join(", ") ?? ""} onChange={(event) => updateField("attributes", event.target.value.split(","))} placeholder="Friendly, playful" /><span className="mt-1 block text-xs text-gray-500">Separate attributes with commas.</span></label>
          <label><span className="field-label">Health status</span><select className="field-input" value={form.health?.status ?? ""} onChange={(event) => updateField("health", { ...form.health, vaccinated: form.health?.vaccinated ?? false, status: event.target.value || undefined })}><option value="">Select health status</option><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs Care</option></select></label>
          <label><span className="field-label">Rescued date</span><input type="date" className="field-input" value={form.rescuedDate?.slice(0, 10) ?? ""} onChange={(event) => updateField("rescuedDate", event.target.value || undefined)} /></label>
          <label><span className="field-label">Available since</span><input type="date" className="field-input" value={form.availableSince?.slice(0, 10) ?? ""} onChange={(event) => updateField("availableSince", event.target.value || undefined)} /></label>
          <label><span className="field-label">Adoption fee</span><input type="number" min="0" className="field-input" value={form.adoptionFee ?? ""} onChange={(event) => updateField("adoptionFee", event.target.value ? Number(event.target.value) : undefined)} placeholder="0" /></label>
          <label className="flex items-center gap-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={form.health?.vaccinated ?? false} onChange={(event) => updateField("health", { ...form.health, vaccinated: event.target.checked })} /> Vaccinated</label>
        </div>

        {error && <p className="mt-5 text-sm font-medium text-red-600" role="alert">{error}</p>}
        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => navigate(-1)} className="rounded-md border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50">Cancel</button><button type="button" disabled={isSaving || isLoading} onClick={() => void handleSubmit()} className="rounded-md px-5 py-3 font-semibold text-white transition hover:shadow-lg disabled:opacity-60" style={{ backgroundColor: "rgb(var(--color-primary))" }}>{isLoading ? "Loading..." : isSaving ? (editId ? "Posting..." : "Saving...") : editId ? "Post adoption" : "Save draft"}</button></div>
      </section>
    </main>
  );
};
