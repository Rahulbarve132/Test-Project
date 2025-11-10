export interface UserProfile {
  sub: string;
  name: string;
  email: string;
  phone_number?: string;
  picture?: string;
}

export interface UpdatePhoneRequest {
  phoneNumber: string;
}