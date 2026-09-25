import { API_URL } from "../constants/api";
import type { Pet } from "../containers/Home/FeaturedPetsSection";

interface BackendAnimal {
  _id: string;
  name: string;
  species: Pet["type"];
  breed?: string;
  age?: number;
  location?: { city?: string };
  photos?: string[];
  attributes?: string[];
  health?: { vaccinated?: boolean };
  rescuedDate?: string;
  createdAt?: string;
}

interface AnimalFeedResponse {
  data?: BackendAnimal[];
}

export const mapAnimalToPet = (animal: BackendAnimal): Pet => ({
  id: animal._id,
  name: animal.name,
  type: animal.species,
  age: animal.age ?? 0,
  breed: animal.breed ?? "Mixed breed",
  isVaccinated: animal.health?.vaccinated ?? false,
  liked: false,
  location: animal.location?.city ?? "Location unavailable",
  rescuedDate: animal.rescuedDate ?? animal.createdAt ?? new Date().toISOString(),
  attributes: animal.attributes ?? [],
  imageUrl: animal.photos?.[0] ?? "https://loremflickr.com/400/400/rescue,animal",
});

export const fetchAnimalFeed = async (
  limit: number,
  location?: { lat: number | string; lng: number | string },
): Promise<Pet[]> => {
  const params = new URLSearchParams({ limit: String(limit) });
  if (location) {
    params.set("lat", String(location.lat));
    params.set("lng", String(location.lng));
  }

  const response = await fetch(`${API_URL}/animal/feed?${params.toString()}`);
  if (!response.ok) throw new Error("Animal feed request failed");

  const payload = (await response.json()) as AnimalFeedResponse;
  return (payload.data ?? []).map(mapAnimalToPet);
};
