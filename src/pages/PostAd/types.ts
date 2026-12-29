export type ListingForm = {
  title: string;
  description: string;
  price: string;
  condition: string;
  offerType: string;
  swapFor: string;
  governorate: string;
  city: string;
  district: string;
  package: string;
  payment: string;
  whatsapp: boolean;
};

export const initialForm: ListingForm = {
  title: '',
  description: '',
  price: '',
  condition: '',
  offerType: '',
  swapFor: '',
  governorate: '',
  city: '',
  district: '',
  package: '',
  payment: '',
  whatsapp: false,
};

export type Update = <K extends keyof ListingForm>(key: K, value: ListingForm[K]) => void;
