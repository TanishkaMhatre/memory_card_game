const API_BASE_URL = "http://localhost:3000";

type AuthPayload = {
  username: string;
  password: string;
};

type ScorePayload = {
  username: string;
  difficulty: "easy" | "medium" | "hard";
  moves: number;
  time: number;
};

export async function registerUser(payload: AuthPayload) {
  try {
    console.log("REGISTER URL:", `${API_BASE_URL}/api/register`);
    console.log("REGISTER PAYLOAD:", payload);

    const response = await fetch(`${API_BASE_URL}/api/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    console.log("REGISTER STATUS:", response.status);
    console.log("REGISTER RESPONSE:", text);

    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Invalid response" };
    }

    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }

    return data;
  } catch (error: any) {
    console.log("REGISTER ERROR:", error);
    throw new Error(error?.message || "Network request failed");
  }
}

export async function loginUser(payload: AuthPayload) {
  try {
    console.log("LOGIN URL:", `${API_BASE_URL}/api/login`);
    console.log("LOGIN PAYLOAD:", payload);

    const response = await fetch(`${API_BASE_URL}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    console.log("LOGIN STATUS:", response.status);
    console.log("LOGIN RESPONSE:", text);

    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Invalid response" };
    }

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    return data;
  } catch (error: any) {
    console.log("LOGIN ERROR:", error);
    throw new Error(error?.message || "Network request failed");
  }
}

export async function saveScore(payload: ScorePayload) {
  try {
    console.log("SAVE SCORE URL:", `${API_BASE_URL}/api/scores`);
    console.log("SAVE SCORE PAYLOAD:", payload);

    const response = await fetch(`${API_BASE_URL}/api/scores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    console.log("SAVE SCORE STATUS:", response.status);
    console.log("SAVE SCORE RESPONSE:", text);

    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Invalid response" };
    }

    if (!response.ok) {
      throw new Error(data.message || "Failed to save score");
    }

    return data;
  } catch (error: any) {
    console.log("SAVE SCORE ERROR:", error);
    throw new Error(error?.message || "Network request failed");
  }
}

export async function getLeaderboard(
  difficulty?: "easy" | "medium" | "hard",
) {
  try {
    const url = difficulty
      ? `${API_BASE_URL}/api/leaderboard?difficulty=${difficulty}`
      : `${API_BASE_URL}/api/leaderboard`;

    console.log("LEADERBOARD URL:", url);

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const text = await response.text();
    console.log("LEADERBOARD STATUS:", response.status);
    console.log("LEADERBOARD RESPONSE:", text);

    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Invalid response" };
    }

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch leaderboard");
    }

    return data;
  } catch (error: any) {
    console.log("LEADERBOARD ERROR:", error);
    throw new Error(error?.message || "Network request failed");
  }
}