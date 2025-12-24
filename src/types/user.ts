export interface User {
  id: string;
  phone_number: string;
  name: string;
  email: string;
  firebase_uid: string;
  created_at: string;
  updated_at: string;
}

export interface RegistrationData {
  name: string;
  email: string;
}
