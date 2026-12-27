import { useRef, useState } from "react";
import { Check, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { publishAdoptionPost, updateAdoptionPostStatus, type AdoptionPost } from "../utils/adoptionApi";

const statusLabels: Record<AdoptionPost["status"], string> = {
  draft: "Draft", published: "Available for adoption", pending_adoption: "Adoption in progress",
  adopted: "Adopted", archived: "Archived",
};

export const MyAdoptionPostCard = ({ post, onUpdate }: { post: AdoptionPost; onUpdate: (post: AdoptionPost) => void }) => {
  const navigate = useNavigate();
  const [confirmation, setConfirmation] = useState<"adopt" | "reopen" | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [undoStatus, setUndoStatus] = useState<AdoptionPost["status"] | null>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const adopted = post.status === "adopted";
  const headingId = `post-status-${post._id}`;

  const save = async (status: AdoptionPost["status"], undo = false) => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const previousStatus = post.status;
      const updated = status === "published" ? await publishAdoptionPost(post._id) : await updateAdoptionPostStatus(post._id, status);
      onUpdate(updated);
      setConfirmation(null);
      setUndoStatus(!undo && status === "adopted" ? previousStatus : null);
      setNotice(undo ? `${post.name}'s previous status has been restored.` : status === "adopted" ? `${post.name} is marked as adopted and is no longer listed as available.` : `${post.name} is now available for adoption.`);
      requestAnimationFrame(() => actionRef.current?.focus());
    } catch (error) {
      setError(axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
        ? error.response.data.message : "We could not update this post. Please try again.");
    } finally { setSaving(false); }
  };
  const cancel = () => { setConfirmation(null); setError(""); actionRef.current?.focus(); };

  return <article className="rounded-md border border-gray-200 p-5">
    <div className="flex flex-col justify-between gap-4 lg:flex-row">
      <div className="flex items-center gap-4">
        {post.photos[0] && <img src={post.photos[0]} alt={post.name} className="size-16 shrink-0 rounded-lg object-cover" />}
        <div><h2 className="text-xl font-bold text-gray-900">{post.name}</h2><p className="mt-1 text-sm text-gray-600">{post.species} · {post.location.city}</p></div>
      </div>
      <span className={`flex h-fit w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${adopted ? "bg-green-100 text-green-800" : post.status === "published" ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800"}`}>
        {adopted && <Check size={14} aria-hidden="true" />}{statusLabels[post.status]}
      </span>
    </div>
    {post.status === "draft" && <div className="mt-4 rounded-md bg-orange-50 p-4">
      <p className="font-semibold text-orange-900">Help {post.name} get adopted faster</p><p className="mt-1 text-sm text-orange-800">Add optional pet details, or post for adoption now.</p>
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" disabled={saving || confirmation !== null} onClick={() => navigate(`/post-adoption?edit=${post._id}`)} className="rounded-md border border-orange-300 px-4 py-2 text-sm font-semibold text-orange-700 disabled:opacity-60">Edit and post</button><button type="button" disabled={saving || confirmation !== null} onClick={() => void save("published")} className="rounded-md bg-orange-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving && !confirmation ? "Posting..." : "Post adoption"}</button></div>
    </div>}
    {adopted && <p className="mt-4 text-sm text-gray-600">{post.name} has found a home. This post stays here for your records and is hidden from available animals.</p>}
    {post.status !== "archived" && <div className="mt-4">
      <button ref={actionRef} type="button" disabled={saving || confirmation !== null} onClick={() => { setConfirmation(adopted ? "reopen" : "adopt"); setError(""); setNotice(""); }} className={`flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold disabled:opacity-60 ${adopted ? "border-gray-300 text-gray-700 hover:bg-gray-50" : "border-green-300 text-green-800 hover:bg-green-50"}`}>
        {!adopted && <Heart size={16} aria-hidden="true" />}{adopted ? "Make available again" : "Mark as adopted"}
      </button>
    </div>}
    {confirmation && <div role="group" aria-labelledby={headingId} className="mt-4 rounded-lg border border-orange-200 bg-orange-50 p-4" onKeyDown={(event) => { if (event.key === "Escape" && !saving) cancel(); }}>
      <h3 id={headingId} className="font-semibold text-gray-900">{confirmation === "adopt" ? `Has ${post.name} found a home?` : `Make ${post.name} available again?`}</h3>
      <p className="mt-1 text-sm text-gray-600">{confirmation === "adopt" ? "This marks the post as adopted and removes it from available animals. Existing conversations stay in your inbox. You can undo this change." : "This publishes the listing again so adopters can find it and send new requests."}</p>
      <div className="mt-4 flex flex-wrap gap-3"><button type="button" disabled={saving} onClick={() => void save(confirmation === "adopt" ? "adopted" : "published")} className="rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Updating..." : confirmation === "adopt" ? "Yes, mark as adopted" : "Yes, make available"}</button><button autoFocus type="button" disabled={saving} onClick={cancel} className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 disabled:opacity-60">Cancel</button></div>
    </div>}
    {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    {notice && <div className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-800"><p role="status">{notice}</p>{undoStatus && <button type="button" disabled={saving || confirmation !== null} onClick={() => void save(undoStatus, true)} className="mt-2 font-semibold underline disabled:opacity-60">{saving ? "Restoring..." : "Undo"}</button>}</div>}
  </article>;
};
