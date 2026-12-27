import { useState } from "react";
import type { Pet } from "../containers/Home/FeaturedPetsSection";
import { Heart, MapPin, Calendar } from "lucide-react";
import { PetModal } from "./PetModal";
import { Section } from "./Section";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../utils/appStore";
import { useDispatch } from "react-redux";
import { toggleInterested } from "../utils/animalsSlice";
import type { AppDispatch } from "../utils/appStore";

export const Card = ({ pet }: { pet: Pet }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user.user);
  const dispatch = useDispatch<AppDispatch>();
  const isLiked = useSelector((state: RootState) =>
    state.animals.interestedAnimals.some((interestedPet) => interestedPet.id === pet.id),
  );
  const {
    name,
    type,
    age,
    breed,
    isVaccinated,
    location,
    rescuedDate,
    attributes,
    imageUrl,
  } = pet;

  const handleCardClick = () => {
    if (!user) {
      navigate("/login", { state: { from: `/animals/${pet.id}` } });
      return;
    }
    setIsModalOpen(true);
  };

  return (
    <>
      <PetModal pet={pet} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <div className="rounded-lg bg-white shadow-md relative cursor-pointer hover:shadow-lg transition-shadow" onClick={handleCardClick}>
      <img
        src={imageUrl}
        alt={name}
        className="w-full h-56 lg:h-64 object-cover rounded-t-lg"
      />
      <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-1 items-center">
          <span
            className="inline-block rounded-full px-3 py-1 text-sm font-semibold"
            style={{
              backgroundColor: "var(--color-primary-light-bg)",
              color: "rgb(var(--color-primary))",
            }}
          >
            {type}
          </span>
          <p
            className="text-sm font-semibold rounded-full px-3 py-1"
            style={{
              backgroundColor: isVaccinated
                ? "var(--color-success-light-bg)"
                : "rgba(239, 68, 68, 0.15)",
              color: isVaccinated
                ? "rgb(var(--color-success))"
                : "rgb(var(--color-primary))",
            }}
          >
            {isVaccinated === undefined ? "Vaccination unknown" : isVaccinated ? "Vaccinated" : "Not Vaccinated"}
          </p>
        </div>

        <div
          className="bg-white rounded-full size-11 shrink-0 flex items-center justify-center shadow-md cursor-pointer hover:bg-rgb(var(--color-primary)) transition-colors"
          onClick={(event) => {
            event.stopPropagation();
            if (user) dispatch(toggleInterested(pet));
            else navigate("/login");
          }}
        >
          <Heart
            size={24}
            style={{
              color: "rgb(var(--color-primary))",
              fill: isLiked ? "rgb(var(--color-primary))" : "none",
              strokeWidth: 2,
            }}
          />
        </div>
      </div>
      <div className="p-3">
        <h3 className="text-lg font-bold mb-1">{name}</h3>
        <p className="text-xs text-gray-600 mb-1">
          {[breed, age !== undefined ? `${age} years` : undefined].filter(Boolean).join(" · ")}
        </p>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <div className="flex flex-row items-center gap-1">
            <MapPin size={12} className="text-gray-600" />
            <p className="text-xs text-gray-600">{location}</p>
          </div>
          {rescuedDate && <div className="flex flex-row items-center gap-1">
            <Calendar size={12} className="text-gray-600" />
            <p className="text-xs text-gray-600">
              Rescued: {new Date(rescuedDate).toLocaleDateString()}
            </p>
          </div>}
        </div>
        {attributes.length > 0 && <Section title="Attributes" className="">
          <div>
            {attributes.map((attr, index) => (
              <span
                key={index}
                className="inline-block max-w-full bg-gray-200 rounded-full px-2 py-1 text-xs font-semibold text-gray-700 mr-1 mb-1"
              >
                {attr}
              </span>
            ))}
          </div>
        </Section>}
      </div>
      </div>
    </>
  );
};
