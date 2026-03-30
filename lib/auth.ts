import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_KEY = "logged_in_user";

export type StoredUser = {
  id: string;
  username: string;
};

export async function saveUser(user: StoredUser) {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getUser(): Promise<StoredUser | null> {
  const value = await AsyncStorage.getItem(USER_KEY);
  return value ? JSON.parse(value) : null;
}

export async function removeUser() {
  await AsyncStorage.removeItem(USER_KEY);
}