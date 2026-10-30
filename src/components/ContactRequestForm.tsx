import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { markAnimalContacted } from "../utils/animalsSlice";
import type { AppDispatch, RootState } from "../utils/appStore";
import { requestError, startContactRequest, type RequestKind } from "../utils/contactRequests";
import type { Pet } from "../containers/Home/FeaturedPetsSection";

export const ContactRequestForm = ({ pet, kind, onCancel }: { pet: Pet; kind: RequestKind; onCancel: () => void }) => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const user = useSelector((state: RootState) => state.user.user);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    if (!user) { navigate("/login"); return; }
    if (!message.trim()) { setError("Please enter a message."); return; }
    setSending(true);
    setError("");
    try {
      const request = await startContactRequest(pet.id, kind, message.trim());
      dispatch(markAnimalContacted({
        ...pet,
        liked: true,
        contactRequestId: request._id,
        contactRequestStatus: request.status,
      }));
      navigate(`/requests?thread=${request._id}`);
    } catch (error) { setError(requestError(error)); }
    finally { setSending(false); }
  };
  return <form onSubmit={(event) => void submit(event)} className="rounded-lg border border-orange-200 bg-orange-50 p-4 space-y-3">
    <h3 className="font-bold">{kind === "adoption" ? `Apply to adopt ${pet.name}` : `Contact ${pet.name}'s seller`}</h3>
    <p className="text-sm text-gray-600">Your message stays in the app. Email and phone are shared only after acceptance and your explicit choice. Avoid including personal contact details in messages.</p>
    <label className="block"><span className="field-label">{kind === "adoption" ? "Tell the poster about your home and why you would like to adopt this pet" : "What would you like to ask?"}</span><textarea autoFocus required maxLength={2000} className="field-input min-h-28" value={message} onChange={(event) => setMessage(event.target.value)} /></label>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    <div className="flex flex-wrap gap-3"><button type="submit" disabled={sending} className="rounded-md bg-orange-600 text-white px-4 py-2 font-semibold disabled:opacity-60">{sending ? "Sending..." : kind === "adoption" ? "Send adoption request" : "Send enquiry"}</button><button type="button" disabled={sending} onClick={onCancel} className="rounded-md border border-gray-300 px-4 py-2">Cancel</button></div>
  </form>;
};
