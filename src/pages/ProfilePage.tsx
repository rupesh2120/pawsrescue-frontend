import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Check, Heart, MapPin, Pencil, UserRound } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_URL } from "../constants/api";
import { MyAdoptionPostCard } from "../components/MyAdoptionPostCard";
import { Card } from "../components/Card";
import { fetchMyAdoptionPosts, type AdoptionPost } from "../utils/adoptionApi";
import type { RootState } from "../utils/appStore";

interface ProfileData {
  name?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  orgName?: string;
  role?: string;
  address?: { city?: string; state?: string };
  bio?: string;
  contactPreference?: string;
  isEmailVerified?: boolean;
}

const profileFields = ["phone", "bio", "address.city"] as const;

export const ProfilePage = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const interestedAnimals = useSelector((state: RootState) => state.animals.interestedAnimals);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData>(user as ProfileData ?? {});
  const [posts, setPosts] = useState<AdoptionPost[]>([]);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const activeTab = searchParams.get("tab") ?? "profile";

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axios.get<ProfileData>(`${API_URL}/profile`, { withCredentials: true });
        setProfile(response.data);
      } catch (requestError) {
        console.error("Profile request failed:", requestError);
        setError("We could not refresh your profile details.");
      }
    };
    void loadProfile();
  }, []);

  useEffect(() => {
    if (activeTab !== "posts") return;
    void fetchMyAdoptionPosts().then(setPosts).catch((requestError) => {
      console.error("My posts request failed:", requestError);
      setError("We could not load your posts.");
    });
  }, [activeTab]);

  const profileMissing = profileFields.filter((field) => {
    if (field === "phone") return !profile.phone?.trim();
    if (field === "bio") return !profile.bio?.trim();
    return !profile.address?.city?.trim();
  });
  const profileCompletion = Math.round(((profileFields.length - profileMissing.length) / profileFields.length) * 100);
  const setTab = (tab: string) => setSearchParams(tab === "profile" ? {} : { tab });
  const draftCount = useMemo(() => posts.filter((post) => post.status === "draft").length, [posts]);

  const saveProfile = async () => {
    setIsSaving(true);
    setError("");
    try {
      const response = await axios.patch<ProfileData>(`${API_URL}/profile`, {
        phone: profile.phone,
        avatar: profile.avatar,
        orgName: profile.orgName,
        address: profile.address,
        bio: profile.bio,
        role: profile.role,
        contactPreference: profile.contactPreference,
      }, { withCredentials: true });
      setProfile(response.data);
      setIsEditing(false);
    } catch (requestError) {
      console.error("Profile update failed:", requestError);
      setError("We could not save your profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateAddress = (key: "city" | "state", value: string) => {
    setProfile((current) => ({ ...current, address: { ...current.address, [key]: value } }));
  };

  return (
    <main className="min-h-[calc(100vh-80px)] bg-orange-50 px-4 py-10 sm:py-14">
      <section className="mx-auto w-full max-w-5xl rounded-lg bg-white p-6 shadow-xl sm:p-10">
        <header className="flex flex-col justify-between gap-5 border-b border-gray-100 pb-8 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-orange-600">
              {profile.avatar ? <img src={profile.avatar} alt="Profile" className="h-full w-full object-cover" /> : <UserRound size={30} />}
            </div>
            <div><p className="text-sm font-semibold uppercase tracking-wider text-[rgb(var(--color-primary))]">Account center</p><h1 className="mt-1 text-3xl font-bold text-gray-900">Hi, {profile.name ?? "there"}</h1><p className="mt-1 text-sm text-gray-500">{profile.email}</p></div>
          </div>
          <button type="button" onClick={() => navigate("/post-adoption")} className="rounded-md px-5 py-3 font-semibold text-white" style={{ backgroundColor: "rgb(var(--color-primary))" }}>Post an animal</button>
        </header>

        <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-gray-200"><button type="button" onClick={() => setTab("profile")} className={`border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap ${activeTab === "profile" ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500"}`}>Profile</button><button type="button" onClick={() => setTab("posts")} className={`border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap ${activeTab === "posts" ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500"}`}>My Posts{draftCount > 0 && <span className="ml-2 rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-700">{draftCount}</span>}</button><button type="button" onClick={() => setTab("interested")} className={`border-b-2 px-4 py-3 text-sm font-semibold whitespace-nowrap ${activeTab === "interested" ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500"}`}><Heart size={15} className="mr-1 inline" />Interested</button></nav>
        {error && <p className="mt-5 text-sm text-red-600" role="alert">{error}</p>}

        {activeTab === "profile" && <div className="mt-8 space-y-6">
          {profileMissing.length > 0 && <div className="rounded-md border border-orange-200 bg-orange-50 p-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="font-semibold text-orange-900">Complete your profile</p><p className="mt-1 text-sm text-orange-800">Add {profileMissing.join(", ")} so shelters and adopters know how to reach you.</p></div><button type="button" onClick={() => setIsEditing(true)} className="flex items-center justify-center gap-2 rounded-md border border-orange-300 px-4 py-2 text-sm font-semibold text-orange-800 hover:bg-white"><Pencil size={15} /> Add details</button></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-orange-200"><div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${profileCompletion}%` }} /></div><p className="mt-2 text-xs text-orange-800">{profileCompletion}% complete</p></div>}
          <div className="rounded-md border border-gray-200 p-5"><div className="flex items-center justify-between"><div><h2 className="text-lg font-bold text-gray-900">Your details</h2><p className="mt-1 text-sm text-gray-500">Only the essentials are required. You can update the rest anytime.</p></div><button type="button" onClick={() => setIsEditing((current) => !current)} className="flex items-center gap-2 text-sm font-semibold text-[rgb(var(--color-primary))]"><Pencil size={15} /> {isEditing ? "Close" : "Edit"}</button></div>{isEditing ? <div className="mt-6 grid gap-4 sm:grid-cols-2"><label><span className="field-label">Phone</span><input className="field-input" value={profile.phone ?? ""} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="Your phone number" /></label><label><span className="field-label">Avatar URL</span><input className="field-input" value={profile.avatar ?? ""} onChange={(event) => setProfile({ ...profile, avatar: event.target.value })} placeholder="https://..." /></label><label><span className="field-label">City</span><input className="field-input" value={profile.address?.city ?? ""} onChange={(event) => updateAddress("city", event.target.value)} placeholder="Your city" /></label><label><span className="field-label">State</span><input className="field-input" value={profile.address?.state ?? ""} onChange={(event) => updateAddress("state", event.target.value)} placeholder="Your state" /></label><label className="sm:col-span-2"><span className="field-label">Bio</span><textarea className="field-input min-h-24" value={profile.bio ?? ""} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} placeholder="Tell the community a little about yourself" /></label><button type="button" disabled={isSaving} onClick={() => void saveProfile()} className="w-fit rounded-md px-4 py-2 font-semibold text-white disabled:opacity-60" style={{ backgroundColor: "rgb(var(--color-primary))" }}>{isSaving ? "Saving..." : "Save details"}</button></div> : <div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="profile-detail"><span>Email</span><strong>{profile.email}</strong></div><div className="profile-detail"><span>Role</span><strong>{profile.role ?? "Individual"}</strong></div><div className="profile-detail"><span>Phone</span><strong>{profile.phone ?? "Not added"}</strong></div><div className="profile-detail"><span>Location</span><strong className="flex items-center gap-1"><MapPin size={14} />{profile.address?.city ?? "Not added"}</strong></div><div className="profile-detail sm:col-span-2"><span>About you</span><strong>{profile.bio ?? "Add a short bio to help people know you better."}</strong></div><div className="flex items-center gap-2 text-sm text-green-700"><Check size={16} /> Account created successfully</div></div>}</div>
        </div>}

        {activeTab === "posts" && <div className="mt-8 space-y-5">{posts.length === 0 ? <div className="rounded-md border border-dashed border-gray-300 p-8 text-center"><p className="text-gray-600">You have not posted an animal yet.</p><button type="button" onClick={() => navigate("/post-adoption")} className="mt-4 font-semibold text-[rgb(var(--color-primary))]">Create your first post</button></div> : posts.map((post) => <MyAdoptionPostCard key={post._id} post={post} onUpdate={(updated) => setPosts((current) => current.map((item) => item._id === updated._id ? updated : item))} />)}</div>}
        {activeTab === "interested" && <div className="mt-8">{interestedAnimals.length === 0 ? <div className="rounded-md border border-dashed border-gray-300 p-8 text-center"><Heart className="mx-auto text-gray-300" /><p className="mt-3 text-gray-600">Animals you like will appear here.</p></div> : <div className="grid gap-6 md:grid-cols-2">{interestedAnimals.map((pet) => <Card key={pet.id} pet={pet} />)}</div>}</div>}
      </section>
    </main>
  );
};
