import axios from "axios";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { API_URL } from "../constants/api";
import { Card } from "../components/Card";
import { fetchMyAdoptionPosts, publishAdoptionPost, type AdoptionPost } from "../utils/adoptionApi";
import type { RootState } from "../utils/appStore";

const formatLabel = (key: string) => key.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
const recommendedFields = ["breed", "age", "about"] as const;

export const ProfilePage = () => {
  const user = useSelector((state: RootState) => state.user.user);
  const interestedAnimals = useSelector((state: RootState) => state.animals.interestedAnimals);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Record<string, unknown> | null>(user);
  const [posts, setPosts] = useState<AdoptionPost[]>([]);
  const [error, setError] = useState("");
  const activeTab = searchParams.get("tab") ?? "profile";

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await axios.get(`${API_URL}/profile`, { withCredentials: true });
        const profileData = response.data.user ?? response.data;
        if (profileData && typeof profileData === "object") setProfile(profileData as Record<string, unknown>);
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

  const profileEntries = Object.entries(profile ?? {}).filter(([key]) => !key.toLowerCase().includes("password"));
  const setTab = (tab: string) => setSearchParams(tab === "profile" ? {} : { tab });
  const missingFields = (post: AdoptionPost) => recommendedFields.filter((field) => post[field] === undefined || post[field] === null || post[field] === "");

  const handlePublish = async (post: AdoptionPost) => {
    try {
      const updatedPost = await publishAdoptionPost(post._id);
      setPosts((current) => current.map((item) => item._id === updatedPost._id ? updatedPost : item));
    } catch (requestError) {
      console.error("Publish request failed:", requestError);
      setError("Add all recommended details before publishing this post.");
    }
  };

  return (
    <main className="min-h-[calc(100vh-80px)] bg-orange-50 px-4 py-12">
      <section className="mx-auto w-full max-w-5xl rounded-lg bg-white p-6 shadow-xl sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-wider text-[rgb(var(--color-primary))]">Account center</p><h1 className="mt-2 text-3xl font-bold text-gray-900">Your profile</h1></div><button type="button" onClick={() => navigate("/post-adoption")} className="rounded-md px-4 py-3 font-semibold text-white" style={{ backgroundColor: "rgb(var(--color-primary))" }}>Post an animal</button></div>
        <div className="mt-8 flex gap-2 border-b border-gray-200"><button type="button" onClick={() => setTab("profile")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${activeTab === "profile" ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500"}`}>Profile</button><button type="button" onClick={() => setTab("posts")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${activeTab === "posts" ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500"}`}>My Posts</button><button type="button" onClick={() => setTab("interested")} className={`border-b-2 px-4 py-3 text-sm font-semibold ${activeTab === "interested" ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500"}`}>Interested</button></div>
        {error && <p className="mt-6 text-sm text-red-600" role="alert">{error}</p>}
        {activeTab === "profile" && <div className="mt-8 divide-y divide-gray-100 rounded-md border border-gray-200">{profileEntries.length > 0 ? profileEntries.map(([key, value]) => <div key={key} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:justify-between"><span className="text-sm font-semibold text-gray-600">{formatLabel(key)}</span><span className="text-sm text-gray-900">{typeof value === "object" ? JSON.stringify(value) : String(value)}</span></div>) : <p className="px-4 py-6 text-sm text-gray-600">No profile details were returned.</p>}</div>}
        {activeTab === "posts" && <div className="mt-8 space-y-5">{posts.length === 0 ? <p className="text-gray-600">You have not posted an animal yet.</p> : posts.map((post) => { const missing = missingFields(post); return <article key={post._id} className="rounded-md border border-gray-200 p-5"><div className="flex flex-col justify-between gap-4 sm:flex-row"><div><h2 className="text-xl font-bold text-gray-900">{post.name}</h2><p className="mt-1 text-sm text-gray-600">{post.species} · {post.location.city}</p></div><span className={`h-fit rounded-full px-3 py-1 text-xs font-semibold ${post.status === "published" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{post.status}</span></div>{post.status === "draft" && <div className="mt-4 rounded-md bg-orange-50 p-4"><p className="text-sm text-orange-900">Add more details to help {post.name} get adopted faster — {missing.length} field{missing.length === 1 ? "" : "s"} missing.</p><div className="mt-3 flex gap-3"> <button type="button" onClick={() => navigate(`/post-adoption?edit=${post._id}`)} className="rounded-md border border-orange-300 px-4 py-2 text-sm font-semibold text-orange-700">Complete details</button>{missing.length === 0 && <button type="button" onClick={() => void handlePublish(post)} className="rounded-md px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: "rgb(var(--color-primary))" }}>Publish post</button>}</div></div>}</article>; })}</div>}
        {activeTab === "interested" && <div className="mt-8">{interestedAnimals.length === 0 ? <p className="text-gray-600">Animals you like will appear here.</p> : <div className="grid gap-6 md:grid-cols-2">{interestedAnimals.map((pet) => <Card key={pet.id} pet={pet} />)}</div>}</div>}
      </section>
    </main>
  );
};
