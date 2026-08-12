import mongoose, { Schema, Document } from 'mongoose';

export interface IVehicule extends Document {
  marque: string;
  modele: string;
  cat: string;
  forme: string;
  photos: string[];
  prix: number;
  caution: number;
  note: number;
  avis: number;
  places: number;
  bagages: number;
  boite: string;
  energie: string;
  puissance: string;
  km: string;
  plaque: string;
  clim: boolean;
  teinte: string;
  teinte2: string;
  accroche: string;
  createdAt: Date;
  updatedAt: Date;
}

const VehiculeSchema: Schema = new Schema(
  {
    marque: { type: String, required: true, trim: true },
    modele: { type: String, required: true, trim: true },
    cat: { type: String, required: true, default: 'Citadine' },
    forme: { type: String, required: true, default: 'berline' },
    photos: { type: [String], default: [] },
    prix: { type: Number, required: true, default: 0 },
    caution: { type: Number, required: true, default: 0 },
    note: { type: Number, default: 4.5 },
    avis: { type: Number, default: 0 },
    places: { type: Number, required: true, default: 5 },
    bagages: { type: Number, required: true, default: 2 },
    boite: { type: String, default: 'Manuelle' },
    energie: { type: String, default: 'Essence' },
    puissance: { type: String, default: '' },
    km: { type: String, default: '200 km / jour' },
    plaque: { type: String, default: '' },
    clim: { type: Boolean, default: true },
    teinte: { type: String, default: '#6C7BFF' },
    teinte2: { type: String, default: '#B8C0FF' },
    accroche: { type: String, default: '' },
  },
  { timestamps: true },
);

export default mongoose.model<IVehicule>('Vehicule', VehiculeSchema);
