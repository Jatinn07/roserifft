export type OrderProfile = {
  name: string;
  email: string;
  phone: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  isVerified?: boolean;
};

export type DeliveryAddress = {
  id: string;
  label: string;
  name: string;
  phone: string;
  street: string;
  apartment: string;
  city: string;
  state: string;
  pincode: string;
  countryCode?: string;
  isDefault?: boolean;
};

export type AddressInput = Omit<DeliveryAddress, "id">;
export type AccountData = { profile: OrderProfile; addresses: DeliveryAddress[] };
