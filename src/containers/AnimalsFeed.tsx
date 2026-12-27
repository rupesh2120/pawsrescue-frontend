import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LocateFixed, LoaderCircle, MapPin, Search } from "lucide-react";
import { Card } from "../components/Card";
import { fetchAnimals } from "../utils/animalsSlice";
import type { AppDispatch, RootState } from "../utils/appStore";

interface LocationSuggestion {
  display_name: string;
  lat: string;
  lon: string;
}

export const AnimalsFeed = () => {
  const [selectedType, setSelectedType] = useState<string>("All Animals");
  const [locationText, setLocationText] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [locationError, setLocationError] = useState("");
  const [locationPromptVisible, setLocationPromptVisible] = useState(false);
  const suggestionRequest = useRef<AbortController | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const userId = useSelector((state: RootState) => state.user.user?._id);
  const { animals: petsData, isLoading, error: feedError } = useSelector((state: RootState) => state.animals);

  useEffect(() => {
    void dispatch(fetchAnimals({ limit: 50 }));
  }, [dispatch, userId]);

  useEffect(() => {
    const query = locationText.trim();
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    const timeout = window.setTimeout(async () => {
      suggestionRequest.current?.abort();
      const controller = new AbortController();
      suggestionRequest.current = controller;
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: query, format: "json", limit: "5" })}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Location lookup failed");
        setSuggestions((await response.json()) as LocationSuggestion[]);
      } catch (error) {
        if ((error as DOMException).name !== "AbortError") setSuggestions([]);
      }
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [locationText]);

  const fetchFeed = async ({ lat, lng }: { lat?: number | string; lng?: number | string } = {}) => {
    const params = new URLSearchParams();
    if (lat !== undefined && lng !== undefined) {
      params.set("lat", String(lat));
      params.set("lng", String(lng));
    }
    setLocationError("");
    void dispatch(fetchAnimals({
      limit: 50,
      location: lat !== undefined && lng !== undefined ? { lat, lng } : undefined,
    }));
  };

  const selectLocation = (suggestion: LocationSuggestion) => {
    setLocationText(suggestion.display_name);
    setSuggestions([]);
    void fetchFeed({ lat: suggestion.lat, lng: suggestion.lon });
  };

  const handleAreaSearch = async () => {
    const query = locationText.trim();
    if (!query) return;
    setSuggestions([]);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ q: query, format: "json", limit: "1" })}`);
      if (!response.ok) throw new Error("Location lookup failed");
      const results = (await response.json()) as LocationSuggestion[];
      if (!results.length) {
        setLocationError("Could not find that location. Try a different area name.");
        return;
      }
      selectLocation(results[0]);
    } catch {
      setLocationError("Something went wrong finding that location.");
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location services.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocationText("Current location");
        setLocationPromptVisible(false);
        void fetchFeed({ lat: coords.latitude, lng: coords.longitude });
      },
      () => setLocationPromptVisible(true),
    );
  };

  const animalTypes = ["All Animals", "Dog", "Cat", "Bird", "Rabbit", "Other"];

  const filteredPets =
    selectedType === "All Animals"
      ? petsData
      : petsData.filter((pet) => pet.type === selectedType);

  return (
    <div className="min-h-screen bg-gray-50 py-7 sm:py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
            Animals for Adoption
          </h1>
          <p className="text-gray-600">
            Find your perfect companion from our available animals
          </p>
          <div className="relative max-w-2xl mx-auto mt-8 text-left">
            <form onSubmit={(event) => { event.preventDefault(); void handleAreaSearch(); }} className="flex flex-col sm:flex-row gap-3">
              <div className="relative min-w-0 flex-1">
                <MapPin size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={locationText}
                  onChange={(event) => setLocationText(event.target.value)}
                  placeholder="Search by area or city"
                  aria-label="Search by area or city"
                  className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-gray-900 shadow-sm outline-none transition focus:border-[rgb(var(--color-primary))] focus:ring-2 focus:ring-[rgba(236,112,99,0.2)]"
                />
                {suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-[40dvh] overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg">
                    {suggestions.map((suggestion) => (
                      <button
                        key={`${suggestion.lat}-${suggestion.lon}`}
                        type="button"
                        onClick={() => selectLocation(suggestion)}
                        className="flex w-full items-start gap-3 border-b border-gray-100 px-4 py-3 text-left text-sm text-gray-700 last:border-0 hover:bg-orange-50"
                      >
                        <MapPin size={16} className="mt-0.5 shrink-0 text-[rgb(var(--color-primary))]" />
                        <span>{suggestion.display_name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading || !locationText.trim()}
                className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                style={{ backgroundColor: "rgb(var(--color-primary))" }}
              >
                <Search size={18} />
                Search area
              </button>
            </form>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              className="mt-3 flex items-center gap-2 text-sm font-semibold text-[rgb(var(--color-primary))] hover:underline"
            >
              <LocateFixed size={17} />
              Use current location
            </button>
            {locationPromptVisible && (
              <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
                Location permission was denied. Search for an area above to find nearby animals.
              </div>
            )}
            {(locationError || feedError) && (
              <p className="mt-3 text-sm text-red-600">{locationError || feedError}</p>
            )}
            {isLoading && (
              <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <LoaderCircle size={16} className="animate-spin" />
                Finding animals near you...
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {animalTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className="min-h-11 px-4 sm:px-6 py-2 rounded-full font-semibold transition-all duration-300"
              style={{
                backgroundColor:
                  selectedType === type
                    ? "rgb(var(--color-primary))"
                    : "white",
                color:
                  selectedType === type
                    ? "white"
                    : "rgb(var(--color-primary))",
                border:
                  selectedType === type
                    ? "none"
                    : `2px solid rgb(var(--color-primary))`,
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPets.length > 0 ? (
            filteredPets.map((pet) => <Card key={pet.id} pet={pet} />)
          ) : (
            <div className="col-span-full text-center py-7 sm:py-12">
              <p className="text-gray-600 text-lg">
                No animals found for the selected type.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
