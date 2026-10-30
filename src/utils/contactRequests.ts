import axios from "axios";
import { API_URL } from "../constants/api";

export type RequestKind = "adoption" | "enquiry";
export type ContactChannel = "in_app_only" | "email" | "phone";
export interface ContactRequest {
  _id: string;
  animal: { _id?: string; name: string; species?: string; photo?: string };
  kind: RequestKind;
  status: "pending" | "accepted" | "declined" | "cancelled";
  isPoster: boolean;
  blocked: boolean;
  blockedByMe: boolean;
  reportedByMe: boolean;
  myShare: ContactChannel;
  myContactPreference: ContactChannel;
  contact: { email?: string; phone?: string };
  messages: { _id: string; text: string; mine: boolean; createdAt: string }[];
  updatedAt: string;
}
const options = { withCredentials: true };
export const requestError = (error: unknown) => axios.isAxiosError(error)
  ? (typeof error.response?.data?.message === "string" ? error.response.data.message : error.response?.status === 401 ? "Please log in to continue." : "Could not complete this request. Please try again.")
  : "Could not complete this request. Please try again.";
export const startContactRequest = async (animalId: string | number, kind: RequestKind, message: string) => {
  const response = await axios.post<{ data: ContactRequest }>(`${API_URL}/animal/${animalId}/requests`, { kind, message }, options);
  return response.data.data;
};
export const fetchContactRequests = async () => {
  const response = await axios.get<{ data: ContactRequest[] }>(`${API_URL}/requests`, options);
  return response.data.data;
};
export const replyToRequest = async (id: string, message: string) => {
  const response = await axios.post<{ data: ContactRequest }>(`${API_URL}/requests/${id}/messages`, { message }, options);
  return response.data.data;
};
export const actOnRequest = async (id: string, action: string, extra: { channel?: ContactChannel; reason?: string } = {}) => {
  const response = await axios.post<{ data: ContactRequest }>(`${API_URL}/requests/${id}/actions`, { action, ...extra }, options);
  return response.data.data;
};
