import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, Heart, MapPin, Pencil, UserRound, PawPrint, Mail, Phone, ShieldCheck, FileText, Plus, Sparkles, MessageCircle, X, LoaderCircle } from "lucide-react";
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
  const requestedTab = searchParams.get("tab");
  const activeTab = requestedTab === "posts" || requestedTab === "interested" ? requestedTab : "profile";
  const [savedProfile, setSavedProfile] = useState<ProfileData>(user as ProfileData ?? {});
  const [postsLoading, setPostsLoading] = useState(requestedTab === "posts");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axios.get<ProfileData>(`${API_URL}/profile`, { withCredentials: true });
        setProfile(response.data);
        setSavedProfile(response.data);
      } catch (requestError) {
        console.error("Profile request failed:", requestError);
        setError("We could not refresh your profile details.");
      }
    };
    void loadProfile();
  }, []);

  useEffect(() => {
    if (activeTab !== "posts") return;
    let cancelled = false;
    void fetchMyAdoptionPosts().then(data => { if (!cancelled) setPosts(data); }).catch((requestError) => {
      if (cancelled) return;
      console.error("My posts request failed:", requestError);
      setError("We could not load your posts.");
    }).finally(() => { if (!cancelled) setPostsLoading(false); });
    return () => { cancelled = true; };
  }, [activeTab]);

  const profileMissing = profileFields.filter(field => {
    if (field === "phone") return !profile.phone?.trim();
    if (field === "bio") return !profile.bio?.trim();
    return !profile.address?.city?.trim();
  });
  const profileCompletion = Math.round(((profileFields.length - profileMissing.length) / profileFields.length) * 100);
  const setTab = (tab: string) => {
    if (tab === "posts" && activeTab !== "posts") setPostsLoading(true);
    setSearchParams(tab === "profile" ? {} : { tab });
  };
  const draftCount = useMemo(() => posts.filter(post => post.status === "draft").length, [posts]);
  const saveProfile = async () => {
    if (isSaving) return;
    setIsSaving(true); setError(""); setNotice("");
    try {
      const response = await axios.patch<ProfileData>(`${API_URL}/profile`, {
        phone: profile.phone, avatar: profile.avatar, orgName: profile.orgName,
        address: profile.address, bio: profile.bio, role: profile.role,
        contactPreference: profile.contactPreference,
      }, { withCredentials: true });
      setProfile(response.data); setSavedProfile(response.data);
      setIsEditing(false); setNotice("Your profile has been updated.");
    } catch (requestError) {
      console.error("Profile update failed:", requestError);
      setError("We could not save your profile changes.");
    } finally { setIsSaving(false); }
  };
  const updateAddress = (key: "city" | "state", value: string) => {
    setProfile(current => ({ ...current, address: { ...current.address, [key]: value } }));
  };
  const displayProfile = isEditing ? savedProfile : profile;
  const locationLabel = [displayProfile.address?.city, displayProfile.address?.state].filter(Boolean).join(", ");
  const startEditing = () => { setNotice(""); setIsEditing(true); };
  const cancelEditing = () => { setProfile(savedProfile); setIsEditing(false); setError(""); };

  return <main className="care-page profile-page">
    <section className="profile-banner"><div className="care-shell"><span className="care-eyebrow"><PawPrint size={16} /> YOUR LITTLE CORNER OF KINDNESS</span><div className="profile-welcome"><div><h1>Hello, {displayProfile.name?.split(" ")[0] || "there"}<span>.</span></h1><p>A place for your story, your favourite paws, and new beginnings.</p></div><button className="care-location" onClick={() => navigate("/post-adoption")}><Plus size={18} /> Post an animal</button></div></div></section>
    <div className="care-shell profile-layout">
      <aside className="profile-sidebar">
        <section className="profile-identity"><div className="profile-avatar"><UserRound size={40} />{displayProfile.avatar ? <img src={displayProfile.avatar} alt={`${displayProfile.name || 'Your'} profile`} onError={e => { e.currentTarget.style.display = 'none'; }} /> : null}<span><Heart size={13} fill="currentColor" /></span></div><h2>{displayProfile.name || "Animal advocate"}</h2><span className="profile-role">{displayProfile.role || "Individual"}</span>{locationLabel && <p className="profile-location"><MapPin size={14} />{locationLabel}</p>}<p className="profile-identity-note">A kind heart makes a difference.</p></section>
        <nav className="profile-nav" aria-label="Account navigation">{[{ key: "profile", label: "My profile", icon: UserRound }, { key: "posts", label: "My adoption posts", icon: FileText }, { key: "interested", label: "Interested animals", icon: Heart }].map(({ key, label, icon: Icon }) => <button key={key} aria-current={activeTab === key ? "page" : undefined} className={activeTab === key ? "active" : ""} onClick={() => setTab(key)}><Icon size={18} />{label}{key === "interested" && <span>{interestedAnimals.length}</span>}{key === "posts" && draftCount > 0 && <span>{draftCount}</span>}</button>)}<button onClick={() => navigate("/requests")}><MessageCircle size={18} />Requests & messages<ArrowUpRight size={15} /></button></nav>
        <div className="profile-sidebar-note"><HandHeartIcon /><p>Every small act of kindness leaves a pawprint on a life.</p></div>
      </aside>
      <div className="profile-main">
        {error && <p className="profile-alert" role="alert">{error}</p>}{notice && <p className="profile-notice" role="status"><Check size={16} />{notice}</p>}
        {activeTab === "profile" && <>
          <section className="profile-panel"><div className="profile-panel-heading"><div><span className="care-eyebrow">THE PERSON BEHIND THE KINDNESS</span><h2>Your profile</h2><p>A little about you helps our community connect.</p></div>{!isEditing && <button className="profile-edit" onClick={startEditing}><Pencil size={15} /> Edit profile</button>}</div>
            {isEditing ? <form onSubmit={e => { e.preventDefault(); void saveProfile(); }}><fieldset disabled={isSaving} className="profile-form"><legend className="sr-only">Edit your profile details</legend><label><span className="field-label">Phone</span><input className="field-input" value={profile.phone ?? ""} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="Your phone number" /></label><label><span className="field-label">Avatar URL</span><input className="field-input" value={profile.avatar ?? ""} onChange={(event) => setProfile({ ...profile, avatar: event.target.value })} placeholder="https://..." /></label><label><span className="field-label">City</span><input className="field-input" value={profile.address?.city ?? ""} onChange={(event) => updateAddress("city", event.target.value)} placeholder="Your city" /></label><label><span className="field-label">State</span><input className="field-input" value={profile.address?.state ?? ""} onChange={(event) => updateAddress("state", event.target.value)} placeholder="Your state" /></label><label className="sm:col-span-2"><span className="field-label">Bio</span><textarea className="field-input min-h-24" value={profile.bio ?? ""} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} placeholder="Tell the community a little about yourself" /></label><div className="profile-form-actions sm:col-span-2"><button type="submit" className="care-location" disabled={isSaving}>{isSaving ? <LoaderCircle size={17} className="animate-spin" /> : <Check size={17} />}{isSaving ? "Saving…" : "Save changes"}</button><button type="button" className="profile-edit" onClick={cancelEditing} disabled={isSaving}><X size={16} />Cancel</button></div></fieldset></form> : <><div className="profile-details-grid">{[{ label: "Email address", value: profile.email || "Not added", icon: Mail }, { label: "Phone number", value: profile.phone || "Not added yet", icon: Phone }, { label: "Location", value: locationLabel || "Not added yet", icon: MapPin }, { label: "Community role", value: profile.role || "Individual", icon: UserRound }].map(({ label, value, icon: Icon }) => <div className="profile-info" key={label}><span className="profile-info-icon"><Icon size={18} /></span><div><span>{label}</span><strong>{value}</strong></div></div>)}</div><div className="profile-bio"><span>ABOUT YOU</span><p>{profile.bio || "Your story belongs here. Tell the community a little about yourself and the animals close to your heart."}</p></div><div className="profile-account-status"><ShieldCheck size={16} />{profile.isEmailVerified ? "Email verified" : "You’re part of the PawsRescue community"}</div></>}
          </section>
          <section className="profile-completion"><div className="profile-completion-heading"><span className="profile-completion-icon"><Sparkles size={23} /></span><div><h3>{profileMissing.length ? "A few details. More meaningful connections." : "Looking good. Your profile is complete!"}</h3><p>{profileMissing.length ? `Add your ${profileMissing.map(f => f === "address.city" ? "city" : f).join(", ")} to help people get to know you.` : "Thank you for helping build a more caring community."}</p></div>{profileMissing.length > 0 && !isEditing && <button className="profile-edit" onClick={startEditing}>Add details <ArrowUpRight size={16} /></button>}</div><div className="profile-progress-label"><span>Profile essentials</span><strong>{profileCompletion}%</strong></div><div className="profile-progress" role="progressbar" aria-label="Profile completion" aria-valuenow={profileCompletion} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${profileCompletion}%` }} /></div></section>
        </>}
        {activeTab === "posts" && <section className="profile-panel"><div className="profile-panel-heading"><div><span className="care-eyebrow">SECOND CHANCES START HERE</span><h2>My adoption posts</h2><p>Manage the little lives you’re helping find a home.</p></div></div>{postsLoading ? <div className="care-empty" role="status"><LoaderCircle className="animate-spin" /><p>Loading your adoption posts…</p></div> : posts.length === 0 ? <div className="profile-empty"><PawPrint size={38} /><h3>A new beginning starts with you.</h3><p>Your adoption posts will appear here. Help an animal take the first step towards a loving home.</p><button className="care-location" onClick={() => navigate("/post-adoption")}><Plus size={17} />Create your first post</button></div> : <div className="profile-posts">{posts.map(post => <MyAdoptionPostCard key={post._id} post={post} onUpdate={updated => setPosts(current => current.map(item => item._id === updated._id ? updated : item))} />)}</div>}</section>}
        {activeTab === "interested" && <section className="profile-panel"><div className="profile-panel-heading"><div><span className="care-eyebrow">THE ONES WHO CAUGHT YOUR HEART</span><h2>Interested animals</h2><p>A little closer to finding your perfect companion.</p></div><Heart className="profile-heart" size={25} /></div>{interestedAnimals.length === 0 ? <div className="profile-empty"><Heart size={38} /><h3>There’s a companion waiting for you.</h3><p>When an animal catches your heart, show your interest. You’ll find them here.</p><button className="care-location" onClick={() => navigate("/animals")}>Meet the animals <ArrowUpRight size={17} /></button></div> : <div className="grid gap-6 md:grid-cols-2">{interestedAnimals.map(pet => <Card key={pet.id} pet={pet} />)}</div>}</section>}
        <p className="profile-footnote"><Heart size={13} /> Together, we make room for more happy endings.</p>
      </div>
    </div>
  </main>;
};

function HandHeartIcon() { return <Heart size={24} strokeWidth={1.5} />; }
