import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../utils/appStore";
import { ContactRequestForm } from "./ContactRequestForm";
import type { RequestKind } from "../utils/contactRequests";
import { X } from "lucide-react";
import type { Pet } from "../containers/Home/FeaturedPetsSection";
import { InfoItem } from "./InfoItem";
import { Section } from "./Section";
import { HealthStatus } from "./HealthStatus";

interface PetModalProps {
  pet: Pet;
  isOpen: boolean;
  onClose: () => void;
}

const formatDate = (value?: string) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toLocaleDateString();
};

export const PetModal = ({ pet, isOpen, onClose }: PetModalProps) => {
  if (!isOpen) return null;

  return <PetModalContent key={pet.id} pet={pet} onClose={onClose} />;
};

const PetModalContent = ({ pet, onClose }: Pick<PetModalProps, "pet" | "onClose">) => {
  const contactedPet = useSelector((state: RootState) =>
    state.animals.interestedAnimals.find((animal) => animal.id === pet.id && animal.contactRequestId),
  );
  const contactRequestId = contactedPet?.contactRequestId ?? pet.contactRequestId;
  const [requestKind, setRequestKind] = useState<RequestKind | null>(null);
  const { name, age, breed, type, imageUrl, attributes, location, isVaccinated,
    about, gender, healthStatus, address, contact, adoptionFee } = pet;
  const personality = attributes.map((value) => value.trim()).filter(Boolean);
  const availableSince = formatDate(pet.availableSince);
  const hasContact = Boolean(contact?.orgName);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-2 sm:p-4"
      style={{ backgroundColor: "rgba(10, 9, 9, 0.7)" }} onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`${name} details`}
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] overflow-y-auto overscroll-contain"
        onClick={(event) => event.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b bg-white px-4 py-2 sm:px-6 sm:py-4">
          <h2 className="text-2xl font-bold">{name}</h2>
          <button onClick={onClose} aria-label="Close animal details" className="grid size-11 shrink-0 place-items-center text-gray-500 hover:text-gray-700 transition-colors"><X size={24} /></button>
        </div>
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <img src={imageUrl} alt={name} className="w-full h-48 sm:h-64 object-cover rounded-lg mb-4" />
            <div className="space-y-3">
              {age !== undefined && <InfoItem label="Age" value={`${age} years`} icon="🎂" />}
              <InfoItem label="Type" value={type} icon="🐾" />
              {breed && <InfoItem label="Breed" value={breed} icon="🏷️" />}
              {gender && <InfoItem label="Gender" value={gender} icon="🐾" />}
              {isVaccinated !== undefined && <InfoItem label="Vaccinated" value={isVaccinated ? "Yes" : "No"} icon="💉" valueColor={isVaccinated ? "text-green-600" : "text-red-600"} />}
            </div>
          </div>
          <div className="space-y-6">
            {about?.trim() && <Section title={`About ${name}`}><p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{about}</p></Section>}
            {personality.length > 0 && <Section title="Personality"><div className="flex flex-wrap gap-2">
              {personality.map((attribute, index) => <span key={index} className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: "var(--color-success-light-bg)", color: "rgb(var(--color-success))" }}>{attribute}</span>)}
            </div></Section>}
            {healthStatus && <HealthStatus status={healthStatus} />}
            {(location || address || hasContact) && <Section title={hasContact ? "Location & Contact" : "Location"}>
              <div className="space-y-2 text-sm">
                {(address || location) && <p>📍 {[address, location].filter(Boolean).join(", ")}</p>}
                {contact?.orgName && <p>🏢 {contact.orgName}</p>}
              </div>
            </Section>}
            {(availableSince || adoptionFee !== undefined) && <div className="bg-orange-50 rounded-lg p-4 space-y-3">
              {availableSince && <p className="text-sm">📅 Available since {availableSince}</p>}
              {adoptionFee !== undefined && <p className="text-lg font-bold" style={{ color: "rgb(var(--color-primary))" }}>Adoption fee: {adoptionFee.toLocaleString()}</p>}
            </div>}
            {contactRequestId ? <Link to={`/requests?thread=${contactRequestId}`} className="inline-block rounded-md bg-orange-600 px-4 py-3 font-semibold text-white">View conversation</Link> : requestKind ? <ContactRequestForm pet={pet} kind={requestKind} onCancel={() => setRequestKind(null)} /> : <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setRequestKind("adoption")} className="rounded-md bg-orange-600 px-4 py-3 font-semibold text-white">Adopt {name}</button>
              <button type="button" onClick={() => setRequestKind("enquiry")} className="rounded-md border border-orange-300 px-4 py-3 font-semibold text-orange-700">Contact seller</button>
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
};
