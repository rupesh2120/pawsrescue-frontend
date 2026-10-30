import { API_URL } from "../constants/api";
import type { Pet } from "../containers/Home/FeaturedPetsSection";
import axios from "axios";

interface BackendAnimal {
  _id: string;
  contactRequestId?: string;
  contactRequestStatus?: string;
  name: string;
  species: Pet["type"];
  breed?: string;
  age?: number;
  location?: { city?: string; address?: string };
  about?: string;
  gender?: string;
  availableSince?: string;
  adoptionFee?: number;
  contact?: Pet["contact"];
  photos?: string[];
  attributes?: string[];
  health?: { vaccinated?: boolean; status?: string };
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
  age: animal.age,
  breed: animal.breed?.trim() || undefined,
  isVaccinated: animal.health?.vaccinated,
  about: animal.about?.trim() || undefined,
  gender: animal.gender,
  healthStatus: animal.health?.status,
  address: animal.location?.address?.trim() || undefined,
  availableSince: animal.availableSince,
  adoptionFee: animal.adoptionFee,
  contact: animal.contact?.orgName ? { orgName: animal.contact.orgName } : undefined,
  liked: Boolean(animal.contactRequestId),
  contactRequestId: animal.contactRequestId,
  contactRequestStatus: animal.contactRequestStatus,
  location: animal.location?.city ?? "Location unavailable",
  rescuedDate: animal.rescuedDate,
  attributes: (animal.attributes ?? []).map((attribute) => attribute.trim()).filter(Boolean),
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

  const response = await axios.get<AnimalFeedResponse>(
    `${API_URL}/animal/feed`,
    {
      params,
      withCredentials: true,
    },
  );

  const payload = response.data;
  return (payload.data ?? []).map(mapAnimalToPet);
};

// Contact history is persisted by the backend, so refresh restores these cards.
export const fetchInterestedAnimals = async (): Promise<Pet[]> => {
  const response = await axios.get<AnimalFeedResponse>(
    `${API_URL}/animal/interested`,
    { withCredentials: true },
  );
  return (response.data.data ?? []).map(mapAnimalToPet);
};
