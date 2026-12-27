import { LockKeyhole, PawPrint, UserRound } from "lucide-react";
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { API_URL } from "../constants/api";
import { setUser } from "../utils/userSlice";
import type { AppDispatch } from "../utils/appStore";

export const SignupPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignup = async () => {
    setSignupError("");
    if (!name.trim() || !email.trim() || !password) {
      setSignupError("Please enter your name, email, and password.");
      return;
    }
    if (password.length < 8) {
      setSignupError("Password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/signup`,
        { name: name.trim(), email: email.trim(), password },
        { withCredentials: true },
      );
      dispatch(setUser(response.data.data));
      navigate("/");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setSignupError(error.response?.data?.error ?? error.response?.data?.message ?? "Unable to create your account.");
      } else {
        setSignupError("Unable to create your account. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100dvh-60px)] lg:min-h-[calc(100dvh-76px)] bg-orange-50 px-3 py-6 sm:px-4 sm:py-20">
      <div className="mx-auto w-full max-w-md rounded-lg bg-white p-4 shadow-xl sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: "var(--color-primary-light-bg)", color: "rgb(var(--color-primary))" }}>
            <PawPrint size={28} aria-hidden="true" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-2 text-sm text-gray-600">Join Paws Rescue and help pets find a loving home.</p>
        </div>

        <div className="space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Name</span>
            <span className="relative block">
              <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
              <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Your name or username" className="w-full rounded-md border border-gray-300 py-3 pl-10 pr-3 text-gray-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-orange-300" />
            </span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Email</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" className="w-full rounded-md border border-gray-300 px-3 py-3 text-gray-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-orange-300" />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Password</span>
            <span className="relative block">
              <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} aria-hidden="true" />
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" placeholder="At least 8 characters" className="w-full rounded-md border border-gray-300 py-3 pl-10 pr-3 text-gray-900 outline-none transition focus:border-transparent focus:ring-2 focus:ring-orange-300" />
            </span>
          </label>

          {signupError && <p className="text-sm font-medium text-red-600" role="alert">{signupError}</p>}
          <button type="button" disabled={isSubmitting} onClick={() => void handleSignup()} className="w-full rounded-md py-3 font-semibold text-white transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60" style={{ backgroundColor: "rgb(var(--color-primary))" }}>{isSubmitting ? "Creating account..." : "Create account"}</button>
          <p className="text-center text-sm text-gray-600">Already have an account? <Link className="font-semibold text-[rgb(var(--color-primary))] hover:underline" to="/login">Log in</Link></p>
        </div>
      </div>
    </main>
  );
};
