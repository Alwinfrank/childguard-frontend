import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout";
import api, { apiBaseUrl } from "../api/api";
import axios from "axios";

type LoginRole = "USER" | "POLICE" | "ADMIN";

const loginEndpointByRole: Record<LoginRole, string> = {
  USER: "/auth/login/user",
  POLICE: "/auth/login/police",
  ADMIN: "/auth/login/admin",
};

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const backendLabel = apiBaseUrl.replace(/^https?:\/\//, "");

export default function Login() {
  const navigate = useNavigate();
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<LoginRole>("USER");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [status, setStatus] = useState<"checking" | "online" | "offline">("checking");

  const saveSessionAndRedirect = useCallback((token: string, resolvedRole: string) => {
    const normalizedRole = String(resolvedRole).toUpperCase();
    localStorage.setItem("token", token);
    localStorage.setItem("role", normalizedRole);

    if (normalizedRole === "USER") {
      navigate("/missing");
    } else {
      navigate("/dashboard");
    }
  }, [navigate]);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        await api.get("/api/found");
        setStatus("online");
      } catch (error) {
        console.error("Backend availability check failed", error);
        setStatus("offline");
      }
    };

    checkBackend();
  }, []);

  useEffect(() => {
    if (!googleClientId || role !== "USER") {
      return;
    }

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) {
            setErrorMessage("Google login failed.");
            return;
          }

          try {
            const loginResponse = await api.post("/auth/google", { idToken: response.credential });
            setErrorMessage("");
            saveSessionAndRedirect(loginResponse.data.token, loginResponse.data.role);
          } catch (error) {
            console.error("Google login failed", error);
            if (axios.isAxiosError(error)) {
              setErrorMessage(String(error.response?.data || "Google login failed."));
            } else {
              setErrorMessage("Google login failed.");
            }
          }
        },
      });

      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "filled_blue",
        size: "large",
        shape: "pill",
        text: "signin_with",
        width: 360,
      });
    };

    const existing = document.getElementById("google-gsi-script");
    if (!existing) {
      const script = document.createElement("script");
      script.id = "google-gsi-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;
      document.body.appendChild(script);
    } else {
      initializeGoogle();
    }
  }, [role, saveSessionAndRedirect]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage("Please enter email and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post(loginEndpointByRole[role], {
        email: email.trim(),
        password,
      });

      setErrorMessage("");
      saveSessionAndRedirect(response.data.token, response.data.role || role);
    } catch (error) {
      console.error("LOGIN FAILED:", error);
      if (axios.isAxiosError(error)) {
        const message = error.response?.data;
        setErrorMessage(
          typeof message === "string" && message.trim().length > 0
            ? message
            : `Login failed (${error.response?.status ?? "network error"}).`,
        );
      } else {
        setErrorMessage("Invalid credentials or role mismatch.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="glass-card w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Secure Login</h2>
        <p className="text-muted-foreground mb-6">Authorized access only</p>

        <div className={`mb-5 rounded-lg border px-4 py-3 text-sm ${
          status === "online"
            ? "border-green-500/30 bg-green-500/10 text-green-200"
            : status === "offline"
              ? "border-red-500/30 bg-red-500/10 text-red-200"
              : "border-sky-500/30 bg-sky-500/10 text-sky-200"
        }`}>
          {status === "online"
            ? "Backend connection is live."
            : status === "offline"
              ? `Backend is not reachable on ${backendLabel}.`
              : "Checking backend connection..."}
        </div>

        {role === "ADMIN" ? (
          <div className="mb-5 rounded-lg border border-border bg-secondary/40 px-4 py-3 text-sm text-muted-foreground">
            Admin login for local development:
            <span className="ml-2 text-foreground font-medium">admin@childguard.com / Admin@123</span>
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {errorMessage}
          </div>
        ) : null}

        <form className="space-y-4" onSubmit={handleLogin}>
          <div>
            <label className="block text-sm text-muted-foreground mb-1">Login As</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as LoginRole)}
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="USER">User (Missing Report)</option>
              <option value="POLICE">Police (Missing + Found)</option>
              <option value="ADMIN">Admin (Full Access)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@childguard.com"
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm text-muted-foreground mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {loading ? "Authenticating..." : "Access System"}
          </button>
        </form>

        {role === "USER" ? (
          <div className="mt-6 border-t border-border pt-5">
            <p className="text-sm text-muted-foreground mb-3">or continue with Google</p>
            {googleClientId ? (
              <div ref={googleBtnRef} />
            ) : (
              <p className="text-xs text-yellow-400">Set `VITE_GOOGLE_CLIENT_ID` to enable Google login.</p>
            )}
          </div>
        ) : null}
      </div>
    </AuthLayout>
  );
}
