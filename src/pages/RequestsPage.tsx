import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { actOnRequest, fetchContactRequests, replyToRequest, requestError, type ContactChannel, type ContactRequest } from "../utils/contactRequests";

export const RequestsPage = () => {
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [params, setParams] = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    setError("");
    try { setRequests(await fetchContactRequests()); }
    catch (error) { setError(requestError(error)); }
    finally { setLoading(false); setRefreshing(false); }
  };
  useEffect(() => {
    let active = true;
    void fetchContactRequests().then((data) => { if (active) setRequests(data); })
      .catch((error) => { if (active) setError(requestError(error)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const selected = requests.find((request) => request._id === params.get("thread")) ?? requests[0];
  return <main className="min-h-[calc(100dvh-60px)] lg:min-h-[calc(100dvh-76px)] bg-orange-50 p-4 sm:p-8"><section className="mx-auto max-w-6xl rounded-lg bg-white p-3 sm:p-5 shadow-lg">
    <div className="flex flex-col items-start justify-between gap-3 sm:flex-row"><div><h1 className="text-2xl font-bold">Adoption requests & messages</h1><p className="mt-2 text-sm text-gray-600">Contact details stay private unless explicitly shared after acceptance.</p></div><button disabled={refreshing} onClick={() => void refresh()} className="text-orange-700 font-semibold disabled:opacity-60">{refreshing ? "Refreshing..." : "Refresh"}</button></div>
    {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
    {loading ? <p className="mt-6">Loading requests...</p> : requests.length === 0 ? <p className="mt-6 text-gray-600">No requests yet. Enquiries and adoption applications you send or receive will appear here.</p> : <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
      <nav aria-label="Conversations" className="max-h-[30dvh] space-y-2 overflow-y-auto md:max-h-[70dvh]">{requests.map((request) => <button key={request._id} onClick={() => setParams({ thread: request._id })} aria-current={selected?._id === request._id ? "page" : undefined} className={`block w-full rounded-md border p-3 text-left ${selected?._id === request._id ? "border-orange-400 bg-orange-50" : "border-gray-200"}`}><strong>{request.animal.name}</strong><span className="block text-sm text-gray-600">{request.kind === "adoption" ? "Adoption" : "Enquiry"} · {request.isPoster ? "Received" : "Sent"} · {request.blocked ? "blocked" : request.status}</span></button>)}</nav>
      {selected && <RequestThread key={selected._id} request={selected} onUpdate={(updated) => setRequests((current) => current.map((request) => request._id === updated._id ? updated : request))} />}
    </div>}
  </section></main>;
};

const RequestThread = ({ request, onUpdate }: { request: ContactRequest; onUpdate: (request: ContactRequest) => void }) => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [confirmBlock, setConfirmBlock] = useState(false);
  const active = !request.blocked && ["pending", "accepted"].includes(request.status);
  const run = async (operation: () => Promise<ContactRequest>, onSuccess?: () => void) => {
    if (busy) return;
    setBusy(true); setError("");
    try { onUpdate(await operation()); onSuccess?.(); }
    catch (error) { setError(requestError(error)); }
    finally { setBusy(false); }
  };
  const act = (action: string, extra = {}) => run(() => actOnRequest(request._id, action, extra));
  return <section aria-label="Message thread" className="min-w-0 space-y-4">
    <h2 className="text-xl font-bold">{request.animal.name} · {request.kind === "adoption" ? "Adoption request" : "Enquiry"}</h2>
    <p className="text-sm text-gray-600">{request.blocked ? "This conversation is blocked. Messaging and contact sharing are disabled." : `Status: ${request.status}`}</p>
    {error && <p role="alert" className="text-red-600">{error}</p>}
    {request.isPoster && request.status === "pending" && !request.blocked && <div className="flex flex-wrap gap-3"><button disabled={busy} onClick={() => void act("accept")} className="rounded-md bg-orange-600 px-4 py-2 text-white">Accept request</button><button disabled={busy} onClick={() => void act("decline")} className="rounded-md border px-4 py-2">Decline</button></div>}
    {!request.isPoster && active && <button disabled={busy} onClick={() => void act("cancel")} className="text-sm text-gray-600 underline">Cancel request</button>}
    <div className="max-h-[min(24rem,50dvh)] space-y-3 overflow-y-auto rounded-lg border p-4" aria-live="polite">{request.messages.map((entry) => <article key={entry._id} className={`rounded-lg p-3 break-words ${entry.mine ? "bg-orange-50 ml-6" : "bg-gray-100 mr-6"}`}><p className="text-xs font-semibold text-gray-500">{entry.mine ? "You" : request.isPoster ? "Interested adopter" : "Poster"} · {new Date(entry.createdAt).toLocaleString()}</p><p className="mt-1 whitespace-pre-wrap">{entry.text}</p></article>)}</div>
    {active && <form onSubmit={(event) => { event.preventDefault(); if (message.trim()) void run(() => replyToRequest(request._id, message.trim()), () => setMessage("")); }} className="space-y-2"><label className="block"><span className="field-label">Reply privately in the app</span><textarea required maxLength={2000} value={message} onChange={(event) => setMessage(event.target.value)} className="field-input min-h-24" /></label><p className="text-xs text-gray-500">Avoid sharing personal email or phone in messages.</p><button disabled={busy || !message.trim()} className="rounded-md bg-orange-600 px-4 py-2 text-white disabled:opacity-60">Send message</button></form>}
    {request.status === "accepted" && !request.blocked && <div className="rounded-md border border-orange-200 p-4 space-y-2"><h3 className="font-semibold">Optional contact sharing</h3><p className="text-sm text-gray-600">Choose what the other participant can see. Accepting a request does not share contact details. Your profile preference is {request.myContactPreference.replaceAll("_", " ")}.</p><label className="block"><span className="field-label">Share my contact for this conversation</span><select disabled={busy} className="field-input" value={request.myShare} onChange={(event) => void act("share", { channel: event.target.value as ContactChannel })}><option value="in_app_only">Continue in-app only</option><option value="email">Share my email</option><option value="phone">Share my phone</option></select></label><p className="text-xs text-gray-500">You can stop sharing here. Previously viewed details cannot be recalled.</p>{request.contact.email && <p>Email shared with you: <a href={`mailto:${request.contact.email}`} className="underline">{request.contact.email}</a></p>}{request.contact.phone && <p>Phone shared with you: <a href={`tel:${request.contact.phone}`} className="underline">{request.contact.phone}</a></p>}</div>}
    <div className="flex flex-wrap gap-4 text-sm"><button disabled={busy || request.reportedByMe} onClick={() => setReporting((value) => !value)} className="text-red-700 underline">{request.reportedByMe ? "Report recorded" : "Report conversation"}</button><button disabled={busy || request.blockedByMe} onClick={() => setConfirmBlock(true)} className="text-red-700 underline">{request.blockedByMe ? "Blocked by you" : "Block contact"}</button></div>
    {confirmBlock && <div className="rounded-md border border-red-200 p-3 text-sm"><p>Block this account? This disables this conversation, prevents new requests between these accounts, and hides shared contact details in this thread.</p><div className="mt-2 flex gap-4"><button disabled={busy} onClick={() => void run(() => actOnRequest(request._id, "block"), () => setConfirmBlock(false))} className="font-semibold text-red-700">Block contact</button><button onClick={() => setConfirmBlock(false)}>Cancel</button></div></div>}
    {reporting && <form onSubmit={(event) => { event.preventDefault(); void run(() => actOnRequest(request._id, "report", { reason }), () => setReporting(false)); }} className="space-y-2"><label className="block"><span className="field-label">Report reason</span><textarea required maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} className="field-input" /></label><p className="text-xs text-gray-500">Reports are recorded privately. Use block to stop contact immediately.</p><button disabled={busy || !reason.trim()} className="rounded-md border border-red-300 px-4 py-2 text-red-700">Submit report</button></form>}
  </section>;
};
