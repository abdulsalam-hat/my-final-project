import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SignIn({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg("");

    if (!email.trim() || !password) {
      setMsg("Please fill email and password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        "https://field-notes-staging.up.railway.app/api/v1/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        },
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setMsg(data.message || data.error || "Invalid email or password");
        return;
      }

      const token = data.token || data.accessToken || data.data?.token;
      if (!token) {
        setMsg("Login worked but no token returned from API");
        return;
      }

      const apiUser = data.user || data.data?.user || {};
      const cleanEmail = (apiUser.email || email.trim().toLowerCase()).trim().toLowerCase();
      const userId = apiUser._id || apiUser.id;

      // Keep old avatar if API no return new one, so your picture no go reset
      const savedAvatar = localStorage.getItem(`avatar_${cleanEmail}`);

      const userToSave = {
        name: apiUser.name || apiUser.username || name || email.split("@")[0],
        email: cleanEmail,
        avatar: apiUser.avatar || apiUser.profilePic || savedAvatar || "https://i.pravatar.cc/100?img=12",
        bio: apiUser.bio || "",
        _id: userId, // FIX: save _id
        id: userId,  // FIX: save id too - so both go match
      };

      // FIX 1: Clean old global leak - so previous user deleted list no follow you
      localStorage.removeItem("deleted_posts");
      // FIX 2: Remove any old global posts keys wey fit leak
      localStorage.removeItem("my_posts");
      localStorage.removeItem("blog_posts");
      localStorage.removeItem("posts");
      localStorage.removeItem("all_posts");

      localStorage.setItem("token", token);
      localStorage.setItem("blog_user", JSON.stringify(userToSave));

      // FIX 3: Save avatar per-email too, so Profile go see am after refresh
      if (userToSave.avatar) localStorage.setItem(`avatar_${cleanEmail}`, userToSave.avatar);

      if (onLogin) onLogin(userToSave);
      navigate("/profile", { replace: true });
    } catch (err) {
      setMsg("Network error. Check your internet and try again");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{minHeight: "100vh",display: "flex",justifyContent: "center",alignItems: "center",background: "#f2f2f2",padding: 16,
      }}
    >
      <form
        onSubmit={handleLogin}
        style={{background: "white",width: "100%",maxWidth: 380,padding: 22,borderRadius: 12,boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center", margin: 0 }}>Sign In</h2>
        <p style={{ textAlign: "center", color: "#666", fontSize: 13 }}>
          Welcome back to Field Notes
        </p>

        <p
          style={{fontSize: 13,fontWeight: "bold",  marginBottom: 4,marginTop: 18, }}
        >
          Name
        </p>
        <input type="text"value={name}onChange={(e) => setName(e.target.value)}placeholder="Enter your name"style={{width: "100%",padding: 10,borderRadius: 8,border: "1px solid #ccc",boxSizing: "border-box",
          }}
        />

        <p
          style={{fontSize: 13,fontWeight: "bold",marginBottom: 4,marginTop: 14,
          }}
        >
          Email
        </p>
        <input type="email"value={email}onChange={(e) => setEmail(e.target.value)}placeholder="Enter your email" style={{width: "100%",padding: 10,borderRadius: 8,border: "1px solid #ccc",boxSizing: "border-box",
          }}
        />

        <p
          style={{ fontSize: 13, fontWeight: "bold", marginBottom: 4, marginTop: 14,
          }}
        >
          Password
        </p>
        <input type="password"value={password}onChange={(e) => setPassword(e.target.value)}placeholder="Enter password" style={{ width: "100%", padding: 10,borderRadius: 8, border: "1px solid #ccc",boxSizing: "border-box",
          }}
        />

        {msg && (
          <p
            style={{
              color: "red",fontSize: 13,background: "#ffecec",padding:8,borderRadius: 6,
            }}
          >
            {msg}
          </p>
        )}

        <button type="submit" disabled={loading} style={{width: "100%",padding: 12,marginTop: 18,  background: "black",color: "white",border: "none",borderRadius: 8,fontWeight: "bold",cursor: "pointer",opacity: loading ? 0.6 : 1,
          }}
        >
          {loading ? "Please wait..." : "Login"}
        </button>

        <p style={{ textAlign: "center", fontSize: 13, marginTop: 12 }}>
          No account? <a href="/signup">Sign up</a>
        </p>
      </form>
    </div>
  );
}