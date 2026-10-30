import axios from "axios";
import { API_URL } from "../constants/api";

export interface AdoptionFormData {
  name: string;
  species: string;
  location: {
    city: string;
    address?: string;
    coordinates?: {
      type: "Point";
      coordinates: [number, number];
    };
  };
  photos: string[];
  breed?: string;
  age?: number;
  gender?: string;
  about?: string;
  attributes?: string[];
  health?: {
    vaccinated: boolean;
    status?: string;
  };
  rescuedDate?: string;
  availableSince?: string;
  adoptionFee?: number;
}

export interface AdoptionPost extends AdoptionFormData {
  _id: string;
  status: "draft" | "published" | "pending_adoption" | "adopted" | "archived";
  createdAt: string;
}

export const createAdoptionPost = async (data: AdoptionFormData) => {
  const response = await axios.post<{ data: AdoptionPost }>(
    `${API_URL}/animal/post-adoption`,
    data,
    { withCredentials: true },
  );
  return response.data.data;
};

export const fetchMyAdoptionPosts = async () => {
  const response = await axios.get<{ data: AdoptionPost[] }>(
    `${API_URL}/animal/my-posts`,
    { withCredentials: true },
  );
  return response.data.data;
};

export const publishAdoptionPost = async (id: string, data: Partial<AdoptionFormData> = {}) => {
  const response = await axios.patch<{ data: AdoptionPost }>(
    `${API_URL}/animal/${id}`,
    { ...data, status: "published" },
    { withCredentials: true },
  );
  return response.data.data;
};

export const updateAdoptionPost = async (id: string, data: Partial<AdoptionFormData>) => {
  const response = await axios.patch<{ data: AdoptionPost }>(
    `${API_URL}/animal/${id}`,
    data,
    { withCredentials: true },
  );
  return response.data.data;
};

export const updateAdoptionPostStatus = async (id: string, status: AdoptionPost["status"]) => {
  const response = await axios.patch<{ data: AdoptionPost }>(
    `${API_URL}/animal/${id}`,
    { status },
    { withCredentials: true },
  );
  return response.data.data;
};
